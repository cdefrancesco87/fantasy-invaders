"use strict";
// Vessara, the Weaver Mother: she drops from the dark, walks, jumps between three areas when wounded and fills the field with venom, eggs and web
const LURK_TIME = 1.8; // the silhouette dropping from the ceiling
const EYES_TIME = 2.2; // the eyes light up, then the roar
const ROAR_AT = 0.7;
const SHOW_TIME = 1; // she shows herself: flash, announcement and music
const LURK_DROP = 170; // how far above her height she starts coming down
const AREAS = [52, 160, 268]; // centres: left, centre, right
const JUMP_TIME = 0.5;
const JUMP_HEIGHT = 26;
const LEAP_EVERY = 0.2; // she jumps only at every 20% of health lost
const CREEP_SPEED = 70; // half the ranger's pace
const CREEP_REACH = 40; // how far she moves away, on each side, from the point where she arrived
const HOMING_SPEED = 20; // that point slowly goes back to the centre
const POISE_TIME = 0.4; // the warning before every attack
const SPIT_PAUSE = 0.8; // after the attack, before going back to rest
const VENOM_SPEED = 110;
const SPLIT_Y = 240; // above the barricades the drop splits
const SPLIT_SPEED = 145;
const SECOND_SPIT = 0.5;
const WEB_SPEED = 190;
const WEB_FLOOR = HERO_Y + 20;
const WEB_TIME = 4;
const WEB_REACH = 36; // distance between the centre of the web and the centre of the ranger within which he stays stuck
const WEB_PACE = 0.5; // pace and rate of fire in the web
const EGG_COUNT = 4; // one more below 25%
const EGG_HITS = 2;
const EGG_TIME = 3;
const EGG_CRACK = 1; // in the last moments it shakes and cracks
const EGG_SPIT = 115;
const EGG_SIZE = 26; // side of the hittable part
// The spiders born from the eggs shield her while acid rains; then she sends them toward the ranger, one at a time
const COVER_TIME = 5;
const SEND_EVERY = 1.4;
const SPIDER_SPEED = 110; // faster than the other minions
// in a half circle around her, on the ranger's side
const SHIELD_WIDTH = 50;
const SHIELD_DEPTH = 52;
const SHIELD_TILT = 0.38; // how far the spiders at the ends sit below her middle, in radians
const RAIN_EVERY = 0.7;
const RAIN_SPEED = 105;
// The cocoon, once at half health: four eggs hold it up with their threads. Nothing wounds her until they are all broken
const WRAP_TIME = 0.9;
const KNOTS = [
    [42, 205],
    [112, 172],
    [208, 172],
    [278, 205],
];
const KNOT_HITS = 3;
const KNOT_EVERY = 0.75; // they spit in turn
const KNOT_WARN = 0.4; // the egg about to spit lights up
const TUMBLE_TIME = 0.35;
const TORN_TIME = 1.2; // how long she stays stunned when the cocoon tears
const MARK_TIME = 0.9; // the thread marks where she will drop
const PLUNGE_TIME = 0.4;
const PLUNGE_Y = 225; // the bottom of the silhouette stays above the barricades
const HANG_TIME = 1.4;
const CLIMB_TIME = 1;
const FAST_CLIMB = 0.4; // after the stun
const THREAD_HITS = 3; // hits that snap the thread
const FALLEN_TIME = 1.5;
const FALL = 8;
const SPRAY_SPEED = 90;
/** First at the sides (under her you are safe), then in the middle */
const SPRAYS = [
    { at: 0.6, drops: [-80, -45, 45, 80] },
    { at: 1.15, drops: [-25, 0, 25] },
];
/** Weight of each move by health left: venom venom, web web, eggs eggs, drop drop */
const WEAVER_TABLE = [
    { above: 0.75, venom: 65, web: 35 },
    { above: 0.5, venom: 45, web: 25, eggs: 30 },
    { above: 0.25, venom: 35, web: 20, eggs: 25, drop: 20 },
    { above: -1, venom: 30, web: 20, eggs: 20, drop: 30 },
];
const WEAVER_DEBUTS = [
    ['drop', 0.5],
    ['eggs', 0.75],
];
const restTime = () => (desperate() ? 0.45 : secondPhase() ? 0.6 : 0.8);
const vessaraState = () => ({
    area: 1,
    leapFrom: 0, // where the jump or the shift started from
    mark: 0, // where she will drop
    webs: [], // in flight until they are stuck, then patches on the ground
    webQueue: [], // at which second each of those still to be thrown sets off
    webClock: 0,
    rainIn: 0,
    shieldClock: 0, // how long she has had the shield
    home: AREAS[1], // the point she walks around
    dir: 1,
    leapStep: 0, // health thresholds for which she has already jumped
    eggs: [],
    spitsLeft: 0, // spits still to do
    sprays: 0, // sprays already done during the drop
    threadHits: 0,
    wrapped: false, // she has already made the cocoon
    knotIn: 0, // how long until the next egg of the cocoon lights up
    daze: FALLEN_TIME,
});
function enterVessara() {
    act('lurk');
    boss.y = boss.base - LURK_DROP;
    playSound(50, LURK_TIME, 'sawtooth', 85);
}
const WEAVER_ENTRANCE = {
    lurk() {
        const k = Math.min(1, boss.clock / LURK_TIME);
        boss.y = boss.base - LURK_DROP * (1 - k) ** 2;
        if (k === 1)
            act('eyes');
    },
    eyes(dt, was) {
        if (passes(was, ROAR_AT))
            playRoar();
        if (boss.clock >= EYES_TIME)
            unveil(160, 0.7, 'sawtooth', 700);
    },
    reveal() {
        if (boss.clock >= SHOW_TIME)
            act('rest');
    },
};
function moveVessara(dt, was) {
    if (playPose(WEAVER_ENTRANCE, dt, was))
        return;
    boss.base += BOSS_DESCENT * dt;
    splitVenom();
    moveWebs(dt);
    moveEggs(dt);
    moveShield(dt);
    boss.y = boss.base;
    if (boss.act === 'rest' && !boss.wrapped && secondPhase())
        startCocoon();
    fightPose(WEAVER_ACTS, dt, was);
}
/** Where she is and what she does in each pose; the starting height is the cruising one */
const WEAVER_ACTS = {
    rest(dt) {
        if (forcedLeap())
            return;
        creep(dt);
        if (boss.clock < restTime())
            return;
        boss.move = boss.last = chooseMove(pickWeaverMove);
        if (boss.move !== 'drop') {
            act('windup');
            return playSound(260, 0.3, 'triangle', 620);
        }
        boss.mark = clamp(heroX + 16, 4 + boss.w / 2, W - 4 - boss.w / 2);
        boss.leapFrom = boss.x;
        act('mark');
        playSound(1600, MARK_TIME, 'triangle', 500);
    },
    windup() {
        if (boss.clock < POISE_TIME)
            return;
        act('recover');
        boss.spitsLeft = 0;
        if (boss.move === 'web')
            startWebs();
        else if (boss.move === 'eggs')
            layEggs();
        else {
            spitVenom();
            boss.spitsLeft = desperate() ? 1 : 0;
        }
    },
    recover(dt) {
        creep(dt);
        if (boss.spitsLeft && boss.clock >= SECOND_SPIT) {
            boss.spitsLeft = 0;
            boss.clock = 0;
            spitVenom();
        }
        if (boss.spitsLeft || boss.clock < SPIT_PAUSE)
            return;
        if (!forcedLeap())
            act('rest');
    },
    jump() {
        const k = Math.min(1, boss.clock / JUMP_TIME);
        boss.x = boss.leapFrom + (AREAS[boss.area] - boss.w / 2 - boss.leapFrom) * k;
        boss.y -= Math.sin(k * Math.PI) * JUMP_HEIGHT;
        if (k < 1)
            return;
        boss.home = AREAS[boss.area];
        act('rest');
        playSound(110, 0.1, 'triangle', 60);
    },
    mark() {
        const k = Math.min(1, boss.clock / MARK_TIME);
        boss.x = boss.leapFrom + (boss.mark - boss.w / 2 - boss.leapFrom) * k;
        if (k < 1)
            return;
        act('plunge');
        playSound(900, PLUNGE_TIME, 'sawtooth', 120);
    },
    plunge() {
        const k = Math.min(1, boss.clock / PLUNGE_TIME);
        boss.y += (lowest() - boss.base) * k * k;
        if (k < 1)
            return;
        act('hang');
        boss.sprays = boss.threadHits = 0;
    },
    hang() {
        boss.y = lowest();
        const next = SPRAYS[boss.sprays];
        if (next && boss.clock >= next.at) {
            boss.sprays++;
            for (const vx of next.drops)
                throwFireball(bossCenter() - 3, boss.y + boss.h - 4, vx, SPRAY_SPEED, 'venom');
            playSound(420, 0.18, 'sawtooth', 140);
        }
        if (boss.clock >= HANG_TIME)
            act('climb');
    },
    stunned() {
        boss.y = lowest() + FALL;
        if (boss.clock < boss.daze)
            return;
        boss.daze = FALLEN_TIME;
        act('climb');
    },
    wrap() {
        const k = Math.min(1, boss.clock / WRAP_TIME);
        boss.x = boss.leapFrom + ((W - boss.w) / 2 - boss.leapFrom) * k;
        if (k === 1)
            act('cocoon');
    },
    cocoon(dt) {
        if (boss.eggs.length)
            return spitFromKnots(dt);
        act('tumble');
        boom(bossCenter(), boss.y + 20, '#e8f0ff');
        boom(bossCenter(), boss.y + 40, '#ffffff');
        playSound(1500, 0.35, 'square', 150);
    },
    /** The cocoon torn, she falls to where she can be hit from up close */
    tumble() {
        const k = Math.min(1, boss.clock / TUMBLE_TIME);
        boss.y += (lowest() + FALL - boss.base) * k * k;
        if (k < 1)
            return;
        boss.threadHits = THREAD_HITS;
        boss.daze = TORN_TIME;
        act('stunned');
    },
    climb() {
        const k = Math.min(1, boss.clock / (boss.threadHits >= THREAD_HITS ? FAST_CLIMB : CLIMB_TIME));
        boss.y += (lowest() - boss.base) * (1 - k);
        if (k < 1)
            return;
        boss.home = bossCenter();
        act('rest');
    },
};
const lowest = () => Math.max(boss.base, PLUNGE_Y);
/** Back and forth around her point, without leaving the field */
function creep(dt) {
    const middle = AREAS[1];
    boss.home += clamp(middle - boss.home, -HOMING_SPEED * dt, HOMING_SPEED * dt);
    const reach = boss.w / 2 + 4;
    const [left, right] = [
        Math.max(reach, boss.home - CREEP_REACH),
        Math.min(W - reach, boss.home + CREEP_REACH),
    ];
    const x = bossCenter() + boss.dir * CREEP_SPEED * dt;
    if (x <= left)
        boss.dir = 1;
    else if (x >= right)
        boss.dir = -1;
    boss.x = clamp(x, left, right) - boss.w / 2;
}
// ----- The cocoon -----
/** What she had on the field gives way to the four eggs that hold her up */
function startCocoon() {
    Object.assign(boss, { wrapped: true, leapFrom: boss.x, guards: [], webQueue: [], knotIn: KNOT_EVERY });
    boss.eggs = KNOTS.map(([x, y]) => ({ x, y, t: 0, hp: KNOT_HITS, knot: true, lit: 0 }));
    act('wrap');
    playSound(900, WRAP_TIME, 'triangle', 200);
}
/** One at a time, at random: it lights up, then spits where the ranger is */
function spitFromKnots(dt) {
    const egg = boss.eggs.find((o) => (o.lit ?? 0) > 0);
    if (egg) {
        egg.lit = (egg.lit ?? 0) - dt;
        if (egg.lit > 0)
            return;
        egg.lit = 0;
        const vx = aimAt(egg.x - 3, egg.y, EGG_SPIT) * EGG_SPIT;
        throwFireball(egg.x - 3, egg.y, vx, EGG_SPIT, 'venom');
        return playSound(320, 0.2, 'sawtooth', 110);
    }
    boss.knotIn -= dt;
    if (boss.knotIn > 0)
        return;
    boss.knotIn = KNOT_EVERY - KNOT_WARN;
    boss.eggs[(Math.random() * boss.eggs.length) | 0].lit = KNOT_WARN;
}
/** The arrow that hits the silk bounces off */
const hitCocoon = (shot) => ['wrap', 'cocoon'].includes(boss.act) && hit(shot, boss) && bounceArrow(shot);
/** How many health thresholds she has passed */
const leapStep = () => Math.floor((1 - life()) / LEAP_EVERY + 1e-9);
/** The jump forced by the damage; several thresholds at once count as a single jump */
function forcedLeap() {
    if (leapStep() <= boss.leapStep)
        return false;
    boss.leapStep = leapStep();
    leap();
    return true;
}
/** She jumps to an area other than the nearest one */
function leap() {
    const far = (i) => Math.abs(AREAS[i] - bossCenter());
    const from = [0, 1, 2].reduce((best, i) => (far(i) < far(best) ? i : best));
    const others = [0, 1, 2].filter((i) => i !== from);
    boss.area = others[(Math.random() * others.length) | 0];
    boss.leapFrom = boss.x;
    act('jump');
    playSound(180, 0.2, 'square', 420);
}
function pickWeaverMove() {
    // with eggs or spiders on the field no more eggs; with the shield no drop; with webs under way no more webs nor drop
    const brood = boss.eggs.length || boss.guards.length || imps.length;
    const weaving = boss.webQueue.length || boss.webs.some((web) => !web.stuck);
    const crowded = [
        brood && 'eggs',
        (weaving || boss.webs.length) && 'web',
        (boss.guards.length || weaving) && 'drop',
    ].filter(Boolean);
    const debut = debutNow(WEAVER_DEBUTS, (move) => !crowded.includes(move));
    if (debut)
        return debut;
    const table = weightsNow(WEAVER_TABLE);
    dropLast(table, 'venom');
    for (const move of crowded)
        delete table[move];
    return weighted(table);
}
/** Hit while hanging from the thread: at the third hit the thread snaps */
function vessaraHit(damage) {
    if (boss.act !== 'hang')
        return;
    boss.threadHits += Math.min(1, damage); // the explosive counts as one
    if (boss.threadHits < THREAD_HITS)
        return;
    act('stunned');
    playSound(1500, 0.35, 'square', 150);
}
// ----- Venom: a big drop that splits in three above the barricades -----
function spitVenom() {
    const x = bossCenter() - 3;
    const y = boss.y + boss.h - 8;
    throwFireball(x, y, aimAt(x, y, VENOM_SPEED) * VENOM_SPEED, VENOM_SPEED, 'blob');
    playSound(320, 0.2, 'sawtooth', 110);
}
function splitVenom() {
    const ripe = fireballs.filter((b) => b.look === 'blob' && b.y >= SPLIT_Y);
    if (!ripe.length)
        return;
    fireballs = fireballs.filter((b) => !ripe.includes(b));
    for (const { x, y, vx } of ripe)
        for (const off of [-45, 0, 45])
            throwFireball(x, y, vx + off, SPLIT_SPEED, 'venom', BOSS_FORCE);
    playSound(600, 0.1, 'square', 250);
}
// ----- Webs: three at a time, each where the ranger is at that moment; they slow him down without wounding him -----
/** Same rhythm as Grizzak's traps */
function startWebs() {
    boss.webQueue = [...TRAP_PATTERNS[(roll() * TRAP_PATTERNS.length) | 0]];
    boss.webClock = 0;
}
function throwWeb() {
    const x = bossCenter();
    const y = boss.y + boss.h - 8;
    boss.webs.push({ x, y, vx: ((heroX + 16 - x) * WEB_SPEED) / (WEB_FLOOR - y), t: 0, stuck: false });
    playSound(1100, 0.25, 'triangle', 300);
}
function moveWebs(dt) {
    while (boss.webQueue.length && boss.webQueue[0] <= boss.webClock + 1e-6) {
        boss.webQueue.shift();
        throwWeb();
    }
    boss.webClock += dt;
    for (const web of boss.webs) {
        if (web.stuck)
            web.t += dt;
        else {
            web.x += web.vx * dt;
            web.y += WEB_SPEED * dt;
            if (web.y < WEB_FLOOR)
                continue;
            web.y = WEB_FLOOR;
            web.stuck = true;
            playSound(240, 0.12, 'triangle', 90);
        }
    }
    boss.webs = boss.webs.filter((web) => web.t < WEB_TIME);
}
/** Is the ranger stuck? The magic shield protects him */
const snared = () => Boolean(boss?.webs) &&
    shield <= 0 &&
    boss.webs.some((web) => web.stuck && Math.abs(heroX + 16 - web.x) < WEB_REACH);
/** How fast the ranger's pace and shooting go: 1, or half in the web */
const heroPace = () => (snared() ? WEB_PACE : 1);
// ----- Eggs: scattered in mid-air; if they are not broken in time they spit venom and the spider climbs up to shield her -----
function layEggs() {
    const count = EGG_COUNT + (desperate() ? 1 : 0);
    const slot = 270 / count;
    for (let i = 0; i < count; i++) {
        boss.eggs.push({
            x: 25 + (i + 0.2 + Math.random() * 0.6) * slot,
            y: 165 + Math.random() * 60,
            t: 0,
            hp: EGG_HITS,
            angle: SHIELD_TILT + ((Math.PI - 2 * SHIELD_TILT) * i) / (count - 1), // the place of its spider
        });
    }
    playSound(700, 0.3, 'triangle', 200);
}
function moveEggs(dt) {
    for (const guard of boss.guards)
        guard.t = (guard.t ?? 0) + dt;
    for (const egg of boss.eggs) {
        egg.t += dt;
        if (egg.t < EGG_TIME || egg.knot)
            continue;
        throwFireball(egg.x - 3, egg.y, aimAt(egg.x - 3, egg.y, EGG_SPIT) * EGG_SPIT, EGG_SPIT, 'venom');
        boss.guards.push({
            dx: -Math.cos(egg.angle) * SHIELD_WIDTH, // only a spider's egg gets here: it has its place
            dy: Math.sin(egg.angle) * SHIELD_DEPTH,
            t: 0,
            from: { x: egg.x - 11, y: egg.y - 11 },
        });
        burstEgg(egg);
    }
    boss.eggs = boss.eggs.filter((egg) => egg.t < EGG_TIME || egg.knot);
}
function burstEgg(egg) {
    boom(egg.x, egg.y, '#9aff3a');
    playSound(480, 0.12, 'square', 120);
}
/** For a few seconds the spiders cover her and acid rains from the ceiling; then they set off one at a time */
function moveShield(dt) {
    if (!boss.guards.length) {
        boss.shieldClock = boss.rainIn = 0;
        return;
    }
    boss.shieldClock += dt;
    if (boss.shieldClock >= COVER_TIME) {
        boss.shieldClock -= SEND_EVERY;
        boss.rainIn = Infinity; // the rain is over, until the next shield
        return sendSpider();
    }
    boss.rainIn -= dt;
    if (boss.rainIn > 0)
        return;
    boss.rainIn = RAIN_EVERY;
    throwFireball(4 + Math.random() * (W - 14), -8, 0, RAIN_SPEED, 'acid');
}
/** The spider nearest to the ranger sets off */
function sendSpider() {
    const away = (guard) => Math.abs(guardBox(guard).x + 11 - heroX - 16);
    const next = boss.guards.reduce((best, guard) => (away(guard) < away(best) ? guard : best));
    boss.guards = boss.guards.filter((guard) => guard !== next);
    imps.push({ ...guardBox(next), hp: next.hp, kind: 'spider', vx: 0, vy: 0, speed: SPIDER_SPEED });
    playSound(500, 0.15, 'square', 900);
}
/** The egg touched by box, if any */
const eggAt = (box) => boss.eggs.find((egg) => hit(box, aroundPoint(egg, EGG_SIZE)));
/** Does the arrow end on a web in flight or on an egg? */
function hitSilk(shot) {
    const web = boss.webs.find((o) => !o.stuck && hit(shot, aroundPoint(o, 18)));
    const egg = web ? undefined : eggAt(shot);
    if (!web && !egg)
        return false;
    shot.dead = true;
    if (web) {
        boss.webs = boss.webs.filter((o) => o !== web);
        boom(web.x, web.y, '#e8f0ff');
    }
    else if ((egg.hp -= shot.pow) <= 0) {
        boss.eggs = boss.eggs.filter((o) => o !== egg);
        burstEgg(egg); // no web, so it was an egg
    }
    good(shot, web || egg.hp > 0 ? 5 : FOE_POINTS);
    playSound(500, 0.07, 'square', 150);
    return true;
}
// ----- The finale: seconds from the last hit, then sounds and shakes. The drawing is in render/vessara.js -----
// the thread snaps, she turns over, the legs close, the eyes go out, the little spiders wrap her
const VESSARA_FINALE = {
    fray: 0.5,
    snap: 1,
    land: 1.5,
    curl: 1.75,
    eyes: 2.1,
    wrap: 2.7,
    wrapped: 4.1,
    end: 4.6,
};
/** [second, what happens] */
const VESSARA_CUES = [
    [VESSARA_FINALE.fray, () => playSound(900, 0.12, 'square', 1500)],
    [VESSARA_FINALE.snap, () => playSound(1800, 0.45, 'square', 120)],
    [VESSARA_FINALE.land, () => playThud(1)],
    ...Array.from({ length: 8 }, (_, i) => [
        VESSARA_FINALE.eyes + i * 0.07,
        () => playSound(900 - i * 90, 0.06, 'triangle'),
    ]),
    ...Array.from({ length: 7 }, (_, i) => [
        VESSARA_FINALE.wrap + i * 0.2,
        () => playSound(1500 + (i % 2) * 300, 0.09, 'triangle', 2400),
    ]),
];
// ----- The sheet -----
const vessaraBoss = {
    female: true,
    w: 62,
    hp: 45,
    y: 76,
    song: 'march',
    state: vessaraState,
    enter: enterVessara,
    move: moveVessara,
    entrance: ['lurk', 'eyes', 'reveal'],
    immune: ['wrap', 'cocoon', 'tumble'],
    arrowStops: [hitSilk, hitCocoon],
    bombStops: [eggAt],
    blast(near) {
        // wasted on the silk alone: the charge is not spent
        if (untouchable() && !boss.eggs.some((egg) => near(aroundPoint(egg, EGG_SIZE))))
            charge = BOMB_HITS;
        boss.eggs = boss.eggs.filter((egg) => !near(aroundPoint(egg, EGG_SIZE)));
    },
    onHit: vessaraHit,
    finale: {
        times: VESSARA_FINALE,
        cues: VESSARA_CUES,
        scatter: () => boss.eggs.map(({ x, y }) => [x, y, '#7be030']),
        clear: () => ({ eggs: [], webs: [] }),
    },
};
