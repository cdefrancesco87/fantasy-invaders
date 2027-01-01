"use strict";
// Morvane, the Graveless: skulls that serve as his shield and weapon, skeletons he raises, teleport
const MORVANE_H = 48;
// Entrance: a gravestone on the ledge, three tolls, the bones reassembling, the eyes
const LEDGE_FEET = 118; // the ledge of the crypt
const TOLL_AT = [0.3, 1.2, 2.1];
const GRAVE_TIME = 3;
const BONES_TIME = 1.6;
const KINDLE_TIME = 0.9;
const RISEN_TIME = 1;
// Teleport: [centre, height]. From each one he can be hit through a gap
const HAUNTS = [
    [34, 76],
    [160, 76],
    [286, 76],
    [144, 134],
    [176, 134],
];
const FADE_OUT = 0.3;
const FLAME_TIME = 0.7; // the flame that shows where he comes back
// Skulls: in front of him, on the ranger's line of fire
const SKULL_COUNT = 4;
const SKULL_EVERY = 10; // seconds between one summoning and the next
const SKULL_SIZE = 16;
const SKULL_GAP = 18;
const SKULL_SHIFT = 40; // how quickly they get in line
const SKULL_REACH = 17; // how far they move away from his centre
const SKULL_FLIGHT = 260;
const SKULL_SPREAD = [
    [-62, 40],
    [-34, 62],
    [34, 62],
    [62, 40],
]; // where they go to spit: he stays exposed
const SKULL_ASIDE = [
    [-44, 0],
    [-30, 22],
    [30, 22],
    [44, 0],
];
const SKULL_FRAME = [
    [-27, 0],
    [-27, 22],
    [27, 22],
    [27, 0],
]; // in the Vice: at the sides of the corridor
const CAST_WARN = 0.45;
const SPIT_AFTER = 0.3;
const SPIT_GAP = 0.25;
const SPIT_SPEED = 150;
const WEAK_SPEED = 110; // without skulls
const CAST_REST = 0.4;
// Skeleton archers, from 50%
const ARCHER_W = 20;
const ARCHER_H = 32;
const ARCHER_SPEED = 30;
const ARCHER_EVERY = 2;
const ARCHER_DRAW = 0.45;
const BONE_ARROW_SPEED = 170;
const RAISE_AFTER = 5; // since the first one fell
const RAISE_TIME = 0.8;
// Wall of souls
const SOUL_COUNT = 9;
const SOUL_W = 320 / SOUL_COUNT;
const SOUL_H = 20;
const SOUL_HITS = 2;
const SOUL_SPEED = 60;
const SOUL_TOP = 140;
const ROW_CLEAR = 300; // from here down Morvane goes back to attacking
// Vice: two vortices of souls; only the corridor under him is safe, in one of the three gaps
const VISE_SPOTS = [34, 160, 286];
const VISE_HALF = 34;
const VISE_Y = 88;
const VISE_WARN = 0.8;
const VISE_CLOSE = 1.8;
const VISE_HOLD = 1.5; // how long it stays closed
const VISE_SERIES = [1, 2]; // the first time only one, the second two in a row; then from 1 to VISE_MOST
const VISE_MOST = 3;
const VISE_EVERY = 0.6;
// Finale: everything freezes, the skull tries to recover and fails
const DEATH = { gather: 0.9, flare: 3.1, fizzle: 4, fall: 4.7, end: 5.6 };
const DEATH_FLOAT = 84; // the height of the skull, above the ledge
/** Weight of each move by health left: flames skull flames, souls wall, vise vice */
const NECRO_TABLE = [
    { above: 0.75, flames: 100 },
    { above: 0.5, flames: 65, souls: 35 },
    { above: 0.25, flames: 45, souls: 30, vise: 25 },
    { above: -1, flames: 35, souls: 30, vise: 35 },
];
const NECRO_DEBUTS = [
    ['vise', 0.5],
    ['souls', 0.75],
];
const hoverTime = () => (desperate() ? 0.6 : secondPhase() ? 0.8 : 1);
const morvaneState = () => ({
    h: MORVANE_H,
    skulls: [], // { slot, x, y, t }
    skullIn: SKULL_EVERY,
    guardX: bossCenter(), // the line the skulls are covering
    spits: [], // { at, slot }: flames still to be spat
    archers: [], // { x, dir, down, t, aim }
    archerIn: ARCHER_EVERY,
    archerTurn: 0,
    fallenFor: 0, // how long the first fallen skeleton has been on the ground
    row: null, // { y, souls: [{ i, hp }] }
    vise: null, // { x, t, next }
    vises: 0, // Vices still to do in this series, the one under way included
    series: 0, // how many series he has already started
    haunt: [bossCenter(), boss.base],
});
function enterMorvane() {
    act('grave');
}
function moveMorvane(dt, was) {
    if (playPose(NECRO_ENTRANCE, dt, was))
        return;
    moveSkulls(dt);
    if (playPose(NECRO_REVEAL, dt, was))
        return;
    moveRow(dt);
    moveArchers(dt);
    fightPose(NECRO_ACTS, dt, was);
}
const NECRO_ENTRANCE = {
    grave(dt, was) {
        for (const at of TOLL_AT)
            if (passes(was, at))
                playToll();
        if (boss.clock < GRAVE_TIME)
            return;
        act('bones');
        playSound(60, BONES_TIME, 'square', 240);
    },
    bones() {
        if (boss.clock < BONES_TIME)
            return;
        act('kindle');
        playSound(180, 0.6, 'triangle', 900);
    },
    kindle() {
        if (boss.clock < KINDLE_TIME)
            return;
        callSkulls();
        unveil(90, 0.7, 'sawtooth', 500);
    },
};
/** The skulls already turn */
const NECRO_REVEAL = {
    reveal() {
        if (boss.clock >= RISEN_TIME)
            leaveFor();
    },
};
const NECRO_ACTS = {
    hover() {
        // in the same series no waiting: the flame has already marked the corridor
        if (boss.vises) {
            act('cast');
            return closeVise();
        }
        if (boss.fallenFor >= RAISE_AFTER) {
            act('raise');
            return playSound(80, RAISE_TIME, 'square', 420);
        }
        // while the wall is up he waits: opening a gap under the flames would be too much
        if (boss.clock < hoverTime() || (boss.row && boss.row.y < ROW_CLEAR))
            return;
        // the Vice waits for a clear field: together with other shots it would be unfair
        if (boss.next === 'vise' && (boss.row || fireballs.length))
            return;
        boss.move = boss.last = boss.next;
        act('windup');
        if (boss.move === 'vise') {
            crumbleArchers();
            boss.vises = VISE_SERIES[boss.series++] ?? 1 + Math.floor(roll() * VISE_MOST);
        }
        playSound(boss.move === 'flames' ? 260 : 120, boss.move === 'vise' ? VISE_WARN : CAST_WARN, 'triangle', 700);
    },
    raise() {
        if (boss.clock < RAISE_TIME)
            return;
        raiseArchers();
        act('hover');
    },
    windup() {
        if (boss.clock < (boss.move === 'vise' ? VISE_WARN : CAST_WARN))
            return;
        act('cast');
        if (boss.move === 'souls')
            callRow();
        else if (boss.move === 'vise')
            closeVise();
        else
            loadSpits();
    },
    cast(dt) {
        if (boss.vise)
            return squeeze(dt);
        while (boss.spits.length && boss.spits[0].at <= boss.clock)
            spit(boss.spits.shift().slot); // the loop checks there is one
        const end = boss.move === 'flames' ? boss.spitsEnd : 0;
        if (!boss.spits.length && boss.clock >= end + CAST_REST)
            leaveFor();
    },
    fade() {
        if (boss.clock < FADE_OUT)
            return;
        act('gone');
        playSound(700, FLAME_TIME, 'triangle', 220);
    },
    gone() {
        if (boss.clock < FLAME_TIME)
            return;
        const [x, y] = boss.haunt;
        boss.x = x - boss.w / 2;
        boss.y = boss.base = y;
        boss.guardX = x;
        act('hover');
        for (const skull of boss.skulls)
            Object.assign(skull, skullGoal(skull));
        playSound(200, 0.2, 'square', 600);
    },
};
/** He already picks the next move: for the Vice he must reappear above a gap */
function leaveFor() {
    boss.next = boss.vises ? 'vise' : chooseMove(pickNecroMove);
    const spots = bossCard().haunts(); // whoever vanishes has them
    boss.haunt = spots[Math.floor(roll() * spots.length)];
    act('fade');
    playSound(600, FADE_OUT, 'sine', 120);
}
function pickNecroMove() {
    // the wall and the Vice never together
    const debut = debutNow(NECRO_DEBUTS, () => !boss.row);
    if (debut)
        return debut;
    const table = weightsNow(NECRO_TABLE);
    dropLast(table, 'flames');
    if (boss.row)
        return 'flames';
    return weighted(table);
}
// ----- Skulls -----
/** Puts back the missing skulls */
function callSkulls() {
    boss.skullIn = SKULL_EVERY;
    if (boss.skulls.length === SKULL_COUNT)
        return;
    for (let slot = 0; slot < SKULL_COUNT; slot++) {
        if (boss.skulls.some((skull) => skull.slot === slot))
            continue;
        boss.skulls.push({ slot, t: 0, x: bossCenter(), y: boss.y + boss.h / 2 });
    }
    boss.skulls.sort((a, b) => a.slot - b.slot);
    playSound(300, 0.4, 'square', 900);
}
/** Where a skull must be at this moment */
function skullGoal(skull) {
    const [cx, bottom] = [bossCenter(), boss.y + boss.h];
    const busy = boss.act === 'windup' || boss.act === 'cast';
    const away = busy && boss.move === 'flames'
        ? SKULL_SPREAD
        : busy && boss.move === 'vise'
            ? SKULL_FRAME
            : boss.act === 'raise'
                ? SKULL_ASIDE
                : null;
    if (away) {
        const [dx, dy] = away[skull.slot];
        return { x: clamp(cx + dx, 8, W - 8), y: bottom + dy };
    }
    const i = boss.skulls.indexOf(skull);
    return { x: boss.guardX + (i - (boss.skulls.length - 1) / 2) * SKULL_GAP, y: bottom + 12 };
}
function moveSkulls(dt) {
    boss.skullIn -= dt;
    if (boss.skullIn <= 0 && !absent())
        callSkulls();
    const line = clamp(heroX + 16, bossCenter() - SKULL_REACH, bossCenter() + SKULL_REACH);
    boss.guardX += clamp(line - boss.guardX, -SKULL_SHIFT * dt, SKULL_SHIFT * dt);
    for (const skull of boss.skulls) {
        skull.t += dt;
        const goal = skullGoal(skull);
        const far = Math.hypot(goal.x - skull.x, goal.y - skull.y);
        const step = Math.min(1, (SKULL_FLIGHT * dt) / (far || 1));
        skull.x += (goal.x - skull.x) * step;
        skull.y += (goal.y - skull.y) * step;
    }
}
const skullBox = ({ x, y }) => ({
    x: x - SKULL_SIZE / 2,
    y: y - SKULL_SIZE / 2,
    w: SKULL_SIZE,
    h: SKULL_SIZE,
});
function breakSkull(skull) {
    boss.skulls = boss.skulls.filter((o) => o !== skull);
    boom(skull.x, skull.y, '#7be030');
    boom(skull.x, skull.y, '#e8e0c8');
    playSound(420, 0.2, 'square', 90);
}
/** One after the other, two rounds when he is desperate. Without skulls, a single slow flame */
function loadSpits() {
    const slots = boss.skulls.map((skull) => skull.slot);
    const turns = slots.length ? (desperate() ? [...slots, ...slots] : slots) : [null];
    boss.spits = turns.map((slot, i) => ({ at: SPIT_AFTER + i * SPIT_GAP, slot }));
    boss.spitsEnd = boss.spits.at(-1).at; // never empty here
}
/** slot null: he throws it himself. A skull broken in the meantime does not spit */
function spit(slot) {
    const skull = boss.skulls.find((o) => o.slot === slot);
    if (slot !== null && !skull)
        return;
    const [x, y] = skull ? [skull.x - 3, skull.y + 4] : [bossCenter() - 3, boss.y + boss.h - 8];
    const speed = skull ? SPIT_SPEED : WEAK_SPEED;
    throwFireball(x, y, aimAt(x, y, speed) * speed, speed, 'soul', BOSS_FORCE);
    playSound(380, 0.14, 'sawtooth', 120);
}
// ----- Skeleton archers -----
/** How many are needed now */
const archerCount = () => (desperate() ? 3 : secondPhase() ? 2 : 0);
function moveArchers(dt) {
    const count = archerCount();
    if (boss.archers.length < count && !boss.vises) {
        while (boss.archers.length < count) {
            const i = boss.archers.length;
            boss.archers.push({
                x: [40, W - 40 - ARCHER_W, (W - ARCHER_W) / 2][i],
                dir: i % 2 ? -1 : 1,
                down: false,
                t: 0,
                aim: 0,
                walked: 0,
            });
        }
        playSound(80, 0.6, 'square', 420);
    }
    boss.fallenFor = boss.archers.some((o) => o.down) ? boss.fallenFor + dt : 0;
    if (count && !boss.vise)
        boss.archerIn -= dt;
    const up = boss.archers.filter((o) => !o.down && o.t > RAISE_TIME);
    if (boss.archerIn <= 0 && up.length) {
        boss.archerIn = ARCHER_EVERY;
        up[boss.archerTurn++ % up.length].aim = ARCHER_DRAW;
    }
    boss.archers.forEach((archer, i) => {
        archer.t += dt;
        if (archer.down || archer.t < RAISE_TIME)
            return;
        if (archer.aim > 0) {
            archer.aim -= dt;
            if (archer.aim <= 0)
                looseBone(archer);
            return;
        }
        // each one patrols its part of the ledge
        const part = W / boss.archers.length;
        const slot = [0, boss.archers.length - 1, 1][i];
        const [left, right] = [slot * part + 6, (slot + 1) * part - ARCHER_W - 6];
        if (archer.x <= left)
            archer.dir = 1;
        if (archer.x >= right)
            archer.dir = -1;
        archer.x += archer.dir * ARCHER_SPEED * dt;
        archer.walked += ARCHER_SPEED * dt;
    });
}
function looseBone({ x }) {
    const [ax, ay] = [x + ARCHER_W / 2 - 3, LEDGE_FEET - 14];
    throwFireball(ax, ay, aimAt(ax, ay, BONE_ARROW_SPEED) * BONE_ARROW_SPEED, BONE_ARROW_SPEED, 'bone');
    playSound(600, 0.09, 'square', 260);
}
const archerBox = ({ x }) => ({ x, y: LEDGE_FEET - ARCHER_H, w: ARCHER_W, h: ARCHER_H });
function dropArcher(archer) {
    Object.assign(archer, { down: true, t: 0, aim: 0 });
    boom(archer.x + ARCHER_W / 2, LEDGE_FEET - 16, '#e8e0c8');
    playSound(260, 0.2, 'square', 70);
}
function crumbleArchers() {
    for (const archer of boss.archers)
        if (!archer.down)
            dropArcher(archer);
}
function raiseArchers() {
    for (const archer of boss.archers)
        if (archer.down)
            Object.assign(archer, { down: false, t: 0, hp: 1 });
    boss.fallenFor = 0;
    boss.archerIn = ARCHER_EVERY;
}
// ----- Wall of souls -----
function callRow() {
    boss.row = {
        y: SOUL_TOP,
        souls: Array.from({ length: SOUL_COUNT }, (_, i) => ({ i, hp: SOUL_HITS })),
        struck: [],
    };
    playSound(140, 0.8, 'triangle', 60);
}
/** The wall of souls under way: whoever asks has checked there is one */
const wallOfSouls = () => boss.row;
const soulBox = ({ i }) => ({ x: i * SOUL_W + 3, y: wallOfSouls().y, w: SOUL_W - 6, h: SOUL_H });
function moveRow(dt) {
    const { row } = boss;
    if (!row)
        return;
    row.y += SOUL_SPEED * dt;
    row.souls = row.souls.filter((soul) => {
        const wall = standing(soulBox(soul));
        if (wall) {
            // a wall takes 1 off each barricade, however many souls hit it
            if (!row.struck.includes(wall))
                damageWall(wall, 1, (soul.i + 0.5) * SOUL_W);
            row.struck.push(wall);
            boom(wall.x + WALL_W / 2, wall.y, '#7be030');
        }
        return !wall;
    });
    if (vulnerable() && row.souls.some((soul) => hit(soulBox(soul), heroBox())))
        hurt();
    if (row.y > H || !row.souls.length)
        boss.row = null;
}
// ----- Vice -----
/** The edges of the safe corridor: it narrows from the sides and then stays still */
function viseEdges() {
    const vise = boss.vise; // there is one in that pose
    const k = Math.min(1, vise.t / VISE_CLOSE);
    return [(vise.x - VISE_HALF) * k, W - (W - vise.x - VISE_HALF) * k];
}
function closeVise() {
    boss.vise = { x: bossCenter(), t: 0, next: VISE_CLOSE };
    playSound(110, 1, 'sawtooth', 330);
}
function squeeze(dt) {
    const vise = boss.vise; // the pose starts by closing one
    vise.t += dt;
    const [left, right] = viseEdges();
    const hero = heroBox();
    if (vulnerable() && (hero.x < left || hero.x + hero.w > right))
        hurt();
    if (vise.t >= vise.next && vise.t < VISE_CLOSE + VISE_HOLD) {
        vise.next += desperate() ? VISE_EVERY * 0.7 : boss.skulls.length ? VISE_EVERY : VISE_EVERY * 1.6;
        // it falls straight where the ranger is, on the side of the corridor where the skull is
        const x = clamp(heroX + 16, vise.x - VISE_HALF + 8, vise.x + VISE_HALF - 8);
        throwFireball(x - 3, boss.y + boss.h + 10, 0, SPIT_SPEED, 'soul');
        playSound(380, 0.14, 'sawtooth', 120);
    }
    if (vise.t < VISE_CLOSE + VISE_HOLD)
        return;
    boss.vise = null;
    if (--boss.vises)
        fireballs = []; // the next one starts within a second: the remaining flames would be unfair
    else
        raiseArchers();
    leaveFor();
}
// ----- The ranger's arrows -----
/** What the arrow meets before him: skulls, souls, skeletons */
function boneAt(box) {
    if (entering())
        return undefined;
    const skull = !absent() && boss.skulls.find((o) => hit(box, skullBox(o)));
    if (skull)
        return { skull };
    const soul = boss.row?.souls.find((o) => hit(box, soulBox(o)));
    if (soul)
        return { soul };
    const archer = boss.archers.find((o) => !o.down && hit(box, archerBox(o)));
    return archer && { archer };
}
function breakSoul(soul, force) {
    const { x, y, w } = soulBox(soul);
    soul.hp -= force;
    boom(x + w / 2, y + SOUL_H / 2, '#7be030');
    playSound(soul.hp > 0 ? 700 : 500, 0.12, 'triangle', 150);
    const row = wallOfSouls();
    if (soul.hp <= 0)
        row.souls = row.souls.filter((o) => o !== soul);
}
const FADING_POINTS = 0.25; // how much less it is worth, each time, whatever Morvane puts back on the field
/** Skulls, souls and skeletons always come back: each one gives 30, 23, 15, 8 and then nothing more */
function bonePoints({ skull, soul, archer }, force) {
    if (soul && soul.hp > force)
        return 5;
    const who = skull
        ? `skull${skull.slot}`
        : soul
            ? `soul${soul.i}`
            : `archer${boss.archers.indexOf(archer)}`; // no skull and no soul: an archer
    boss.felled ??= {};
    const times = boss.felled[who] || 0;
    boss.felled[who] = times + 1;
    return Math.round(FOE_POINTS * Math.max(0, 1 - times * FADING_POINTS));
}
function hitBones(shot) {
    const found = boneAt(shot);
    if (!found)
        return false;
    if (!found.soul && holdsOut((found.skull || found.archer), shot))
        return true;
    shot.dead = true;
    good(shot, bonePoints(found, shot.pow));
    if (found.skull)
        breakSkull(found.skull);
    else if (found.soul)
        breakSoul(found.soul, shot.pow);
    else
        dropArcher(found.archer);
    return true;
}
/** Our explosive sweeps away everything it has nearby */
function blastBones(near) {
    if (entering())
        return;
    if (!absent())
        for (const skull of boss.skulls.filter((o) => near(skullBox(o))))
            breakSkull(skull);
    if (boss.row)
        for (const soul of boss.row.souls.filter((o) => near(soulBox(o))))
            breakSoul(soul, SOUL_HITS);
    for (const archer of boss.archers.filter((o) => !o.down && near(archerBox(o))))
        dropArcher(archer);
}
// ----- Finale -----
const breakSkulls = () => [...boss.skulls].forEach(breakSkull);
/** Aura and vortices rise, flicker and go out; then the skull falls and crumbles in a burst of gold */
const DEATH_CUES = [
    [DEATH.gather, () => playSound(60, DEATH.flare - DEATH.gather, 'sawtooth', 700)],
    [DEATH.flare, () => playSound(600, DEATH.fizzle - DEATH.flare, 'triangle', 50)],
    [
        DEATH.fall + 0.35,
        () => {
            boom(W / 2, LEDGE_FEET - 6, '#e8e0c8');
            playSound(200, 0.25, 'square', 50);
        },
    ],
    [DEATH.end, () => ['#ffd23f', '#fff'].forEach((color) => boom(W / 2, LEDGE_FEET - boss.h / 2, color))],
];
// ----- The sheet -----
const morvaneBoss = {
    w: 34,
    hp: 75,
    y: 76,
    song: 'dies',
    state: morvaneState,
    enter: enterMorvane,
    move: moveMorvane,
    entrance: ['grave', 'bones', 'kindle', 'reveal'],
    absent: ['gone'],
    /** Where he can reappear */
    haunts: () => boss.next === 'vise'
        ? VISE_SPOTS.filter((x) => !boss.vises || x !== boss.haunt[0]).map((x) => [x, VISE_Y]) // in the same series never twice in the same spot
        : HAUNTS.filter(([x, y]) => x !== boss.haunt[0] || y !== boss.haunt[1]),
    arrowStops: [hitBones],
    bombStops: [boneAt],
    blast: blastBones,
    finale: {
        times: DEATH,
        cues: DEATH_CUES,
        shatter() {
            breakSkulls();
            crumbleArchers();
            if (boss.row)
                for (const { i } of boss.row.souls)
                    boom((i + 0.5) * SOUL_W, boss.row.y + 10, '#7be030');
        },
        clear: () => ({ row: null, vise: null, spits: [] }),
        blow() {
            flash = 0.35;
            boom(bossCenter(), boss.y + boss.h / 2, '#fff');
            playSound(400, 0.8, 'sawtooth', 40);
        },
        veil: 0.45,
    },
};
