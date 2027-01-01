"use strict";
// Nyxaroth, the Wing of Night: the black dragon, the last boss. The only one in armour, which breaks piece by piece.
// First he sits on a column; without armour he takes off, his eggs hatch, and at the end the crater goes dark
const NYXAROTH = 7; // its place in BOSSES
/** Nyxaroth's steps get the previous clock first */
const PERCH_Y = 52; // height of the drawing's origin when he sits; everything of his is measured from there
const NYX_BODY = 76; // from the origin to the top of the hittable body
const NYX_HALF = 26; // half the width of the body
const NYX_WINGSPAN = 104; // how far from the axis the wings can be hit
const FLIGHT_Y = 62;
// Entrance
const OMEN_TIME = 2.4; // the shadow of the wings crosses the field twice
const LANDING_TIME = 0.8;
const FOLD_TIME = 0.4;
const HOWL_TIME = 1.8;
const PROUD_TIME = 1;
// Armour: a single reserve, that any arrow lowers. Every quarter of it a piece falls, in this order (Claudio)
const ARMOUR_HITS = 48;
const ARMOUR = {
    helm: { dx: 0, dy: 32 },
    left: { dx: -30, dy: 100 },
    right: { dx: 30, dy: 100 },
    chest: { dx: 0, dy: 104 },
};
const STEEL_STEP = ARMOUR_HITS / Object.keys(ARMOUR).length;
const PLATE_HALF = 17; // the breastplate's; beyond it the shoulders begin
const SHOULDER_REACH = 46;
const FOLDED_REACH = 62; // the wings when he sits
// The wrath: he loses the armour and takes off. Nobody can strike
const GLOOM_TIME = 0.8; // he looks at his bare chest
const ROAR_TIME = 1.8;
const STOKE_TIME = 0.9; // he draws in his breath
const BLAZE_TIME = 1.1; // the fire fills the screen
const PART_TIME = 0.95; // and opens from the centre
const HATCH_AT = 70; // hits left when he calls his young: three eggs open
const ERUPT_AT = 45; // and from here on the lava bursts out of the ground
const NIGHT_AT = 30; // hits left when the crater goes dark
const NIGHT_FALL = 1.2;
const FLARE_TIME = 2; // the explosive arrow lights everything up
const SPIT_SHOTS = [0.45, 0.85, 1.25];
const SPIT_TIME = 1.6;
const SPITFIRE_SPEED = 130;
const BURN_TIME = 1.5; // the ground burns where a fireball lands
const BURN_W = 24;
const INHALE_TIME = 1.2;
const SWEEP_REACH = 0.75; // of the field
const SWEEP_SPEED = 100;
const SWEEP_FAST = 120; // in flight
const CHAR_TIME = 1.4; // the ground stays black behind the breath, and harmless
const CHAR_STEP = 6;
const FLAME_W = 28; // the column of fire on the ground
const ERUPT_JETS = [0.5, 1.1, 1.7];
const ERUPT_TIME = 2;
const GEYSER_WARN = 1.2;
const GEYSER_TIME = 0.8;
const GEYSER_FALL = 0.45; // then the column thins out, and no longer wounds
const GEYSER_W = 28;
const HATCH_TIME = 2;
/** Where the eggs that open are, when, and where their wyrmlings go to hover */
const CLUTCH = [
    { x: 161, y: 282, at: 0.7, home: 160 },
    { x: 182, y: 284, at: 1.1, home: 268 },
    { x: 136, y: 296, at: 1.5, home: 52 },
];
const YOUNG_HP = 2;
const YOUNG_W = 22;
const YOUNG_H = 20;
const YOUNG_Y = 224;
const YOUNG_RISE = 1; // how long they take to reach their place
const YOUNG_EVERY = 3.6; // between one spit and the next
const YOUNG_WARN = 0.6; // their jaws glow before
const YOUNG_SPEED = 120;
const GUST_WARN = 0.5; // the wings open wide before the wind blows
const GUST_TIME = 2.5;
const GUST_PUSH = 60; // on the ranger
const GUST_BEND = 130; // on his arrows
const GUST_EVERY = 0.13; // between one ember and the next
const CINDER_FALL = 190;
const CINDER_DRIFT = 95; // with the wind
const SOAR_TIME = 0.7;
const STOOP_WARN = 1; // his shadow on the ground
const STOOP_LOCK = 0.35; // it follows the ranger only at the start
const SWOOP_TIME = 0.6;
const SWOOP_LOW = 176; // height of the origin at the lowest point
const SWOOP_RUN = 170; // how far to the sides it starts and ends
const SWOOP_REACH = 28;
const GLIDE_TIME = 1.5;
/** Weight of each move: on the column, in flight, and once the lava bursts */
const PERCH_TABLE = { spit: 55, inhale: 45 };
const FLIGHT_TABLE = { spit: 30, inhale: 25, gust: 20, climb: 25 };
const LATE_TABLE = { spit: 25, inhale: 25, gust: 10, climb: 20, erupt: 20 };
const inNight = () => boss.flying && boss.hp <= NIGHT_AT;
const nyxPause = () => (!boss.flying ? 1 : inNight() ? 0.5 : 0.7);
/** The drawing's origin: x is its axis */
const nyxOrigin = () => ({ x: bossCenter(), y: boss.y - NYX_BODY });
/** He leans his head out over his chest: only then the arrows reach it */
const headLow = () => !boss.flying && ['spit', 'inhale', 'sweep'].includes(boss.act);
/** Belly and throat glow: arrows on the bare chest count double */
const throatLit = () => ['inhale', 'sweep'].includes(boss.act);
function nyxMouth() {
    const { x, y } = nyxOrigin();
    return { x: x + (boss.gaze || 0) * 11, y: y + (headLow() ? 100 : 74) };
}
const allPlates = () => Object.fromEntries(Object.keys(ARMOUR).map((name) => [name, { name, at: null }])); // one for each piece
const nyxarothState = () => ({
    h: 68,
    steel: ARMOUR_HITS,
    armour: allPlates(),
    released: false, // the shot, since the scene to skip began
    hatched: 0, // how many eggs have opened
    young: [], // { x, y, t, hp, hurt, from, home, wait }
    flying: false,
    ruin: null, // seconds since the column began to collapse
    path: 0, // where he is along the figure eight
    spread: 0, // how wide the eight is: it opens after the take-off
    glideFrom: null, // where the glide starts from
    gaze: 0, // -1 left, 1 right
    charred: [], // where the breath has passed: { x, t }, only to look at
    side: 1, // from which edge the breath or the dive starts
    sweep: 0, // how far the flame has gone
    scorched: null, // the barricade that is stopping the flame
    seared: null, // the barricade that will pay for it once the flame has gone past
    burning: [], // { x, t }
    geysers: [], // { x, t }
    wind: 1,
    mark: 0, // where he swoops
    night: 0, // from 0 to 1
    flare: 0,
    debuts: ['gust', 'climb'],
});
function enterNyxaroth() {
    act('omen');
}
function moveNyxaroth(dt, was) {
    quake -= dt;
    boss.flare -= dt;
    for (const spot of boss.charred)
        spot.t += dt;
    boss.charred = boss.charred.filter((spot) => spot.t < CHAR_TIME);
    if (boss.ruin !== null)
        boss.ruin += dt;
    for (const plate of Object.values(boss.armour))
        if (plate.at !== null)
            plate.at += dt;
    boss.night = clamp(boss.night + (inNight() ? dt : -dt) / NIGHT_FALL, 0, 1);
    if (NYX_SCENES[boss.act] && wantsToSkip())
        return skipScene();
    if (playPose(NYX_SCENES, dt, was))
        return;
    moveBurning(dt);
    moveGeysers(dt);
    moveYoung(dt);
    fightPose(NYX_ACTS, dt, was);
}
// ----- What happens by itself: entrance and wrath -----
/** Once seen whole, each can be skipped with the shot. The save keys, and the poses that can be cut */
const SCENES_SEEN = {
    fantasyNyxEntrance: ['omen', 'land', 'fold', 'howl'],
    fantasyNyxWrath: ['gloom', 'rage', 'kindle', 'blaze'],
};
const sceneNow = () => Object.keys(SCENES_SEEN).find((key) => SCENES_SEEN[key].includes(boss.act));
const skippable = () => Boolean(sceneNow()) && load(sceneNow()) === 1; // there is one if the first half holds;
/** Whoever was already shooting must let go first, or the scene would vanish by mistake */
function wantsToSkip() {
    const pressed = keys.f || keys.u;
    if (!pressed)
        boss.released = true;
    return Boolean(pressed) && boss.released && skippable();
}
function skipScene() {
    if (sceneNow() === 'fantasyNyxWrath')
        return takeOff();
    boss.y = boss.base;
    showNyxaroth();
}
function showNyxaroth() {
    save('fantasyNyxEntrance', 1);
    unveil();
}
/** Behind the fire he has taken off */
function takeOff() {
    save('fantasyNyxWrath', 1);
    boss.flying = true;
    boss.ruin = 0;
    act('part');
}
const NYX_SCENES = {
    omen(dt, was) {
        for (const at of [0.1, 1.3])
            if (passes(was, at))
                playSound(90, 0.9, 'sawtooth', 45);
        if (boss.clock >= OMEN_TIME)
            act('land');
    },
    land() {
        const k = Math.min(1, boss.clock / LANDING_TIME);
        boss.y = boss.base - 260 * (1 - k) ** 2;
        if (k < 1)
            return;
        act('fold');
        rumble(0.3, 1);
    },
    fold() {
        if (boss.clock < FOLD_TIME)
            return;
        act('howl');
        playDragonRoar();
    },
    howl() {
        if (boss.clock > 0.15 && boss.clock < HOWL_TIME - 0.2)
            quake = 0.05;
        if (boss.clock >= HOWL_TIME)
            showNyxaroth();
    },
    reveal() {
        if (boss.clock >= PROUD_TIME)
            act('rest');
    },
    gloom() {
        if (boss.clock < GLOOM_TIME)
            return;
        act('rage');
        playDragonRoar();
    },
    rage() {
        if (boss.clock > 0.12 && boss.clock < ROAR_TIME - 0.15)
            quake = 0.05;
        if (boss.clock < ROAR_TIME)
            return;
        act('kindle');
        playSound(110, STOKE_TIME, 'sawtooth', 520);
    },
    kindle() {
        if (boss.clock < STOKE_TIME)
            return;
        act('blaze');
        playBlaze();
    },
    blaze(dt, was) {
        quake = 0.05;
        for (let i = 0; i < 6; i++)
            if (passes(was, i * 0.18))
                playThud(0.9 - i * 0.1);
        if (boss.clock >= BLAZE_TIME)
            takeOff();
    },
    part(dt, was) {
        for (const at of [0.2, 0.45, 0.7])
            if (passes(was, at))
                rumble(0.15, 0.8);
        fly(dt);
        if (boss.clock >= PART_TIME)
            act('rest');
    },
};
// ----- Moves -----
const NYX_ACTS = {
    rest(dt) {
        if (boss.flying)
            fly(dt);
        boss.gaze = 0;
        if (boss.clock >= nyxPause())
            startNyxMove(chooseMove(pickNyxMove));
    },
    /** Three fireballs in a row; the ground burns where they land */
    spit(dt, was) {
        if (boss.flying)
            fly(dt);
        const lean = heroX + 16 - bossCenter();
        boss.gaze = Math.abs(lean) < 30 ? 0 : Math.sign(lean);
        for (const at of SPIT_SHOTS)
            if (passes(was, at))
                spitFire();
        if (boss.clock >= SPIT_TIME)
            act('rest');
    },
    inhale(dt) {
        if (boss.flying)
            fly(dt * 0.5);
        if (boss.clock < INHALE_TIME)
            return;
        act('sweep');
        playBlaze();
    },
    sweep(dt) {
        if (boss.flying)
            fly(dt * 0.5);
        boss.sweep += (boss.flying ? SWEEP_FAST : SWEEP_SPEED) * dt;
        boss.gaze = Math.sign(Math.trunc((flameGround() - bossCenter()) / 45));
        burnWithBreath();
        if (boss.sweep < W * SWEEP_REACH)
            return;
        leaveScorched();
        act('rest');
    },
    /** He slams his wings down: three jets of lava, each where the ranger is */
    erupt(dt, was) {
        fly(dt * 0.4);
        for (const at of ERUPT_JETS) {
            if (!passes(was, at))
                continue;
            boss.geysers.push({ x: heroX + 16, t: 0 });
            rumble(0.2, 0.9);
            playSound(70, GEYSER_WARN, 'sawtooth', 260);
        }
        if (boss.clock >= ERUPT_TIME)
            act('rest');
    },
    /** He roars, and three eggs of the nest open */
    hatch(dt, was) {
        fly(dt * 0.4);
        if (boss.clock < HATCH_TIME - 0.4)
            quake = 0.05;
        for (const egg of CLUTCH)
            if (passes(was, egg.at))
                openEgg(egg);
        if (boss.clock >= HATCH_TIME)
            act('rest');
    },
    gust(dt, was) {
        fly(dt * 0.4);
        const since = boss.clock - GUST_WARN;
        if (since < 0)
            return;
        blow(dt);
        if (Math.floor(since / GUST_EVERY) !== Math.floor((was - GUST_WARN) / GUST_EVERY))
            dropEmber();
        if (passes(was, GUST_WARN) || passes(was, GUST_WARN + 1.2))
            playSound(700, 1.2, 'triangle', 180);
        if (since >= GUST_TIME)
            act('rest');
    },
    /** Off the screen, upward */
    climb(dt) {
        boss.y -= (240 + 900 * boss.clock) * dt;
        if (boss.clock < SOAR_TIME)
            return;
        act('stoop');
        boss.mark = heroX + 16;
        playSound(1200, STOOP_WARN, 'triangle', 300);
    },
    stoop() {
        if (boss.clock < STOOP_LOCK)
            boss.mark = heroX + 16;
        if (boss.clock < STOOP_WARN)
            return;
        boss.side = boss.mark < W / 2 ? 1 : -1; // it comes down from the nearer edge
        act('swoop');
        playSound(700, SWOOP_TIME, 'sawtooth', 90);
    },
    swoop(dt, was) {
        const k = Math.min(1, boss.clock / SWOOP_TIME);
        placeNyx(boss.mark + boss.side * SWOOP_RUN * (k * 2 - 1), SWOOP_LOW - 330 * Math.abs(k * 2 - 1) ** 1.6);
        if (passes(was, SWOOP_TIME / 2))
            landSwoop();
        if (k < 1)
            return;
        boss.glideFrom = nyxOrigin();
        act('glide');
    },
    /** He climbs back without attacking: the moment to hit him */
    glide(dt) {
        fly(dt);
        if (boss.clock < GLIDE_TIME)
            return;
        boss.glideFrom = null;
        act('rest');
    },
};
function placeNyx(x, y) {
    boss.x = x - boss.w / 2;
    boss.y = y + NYX_BODY;
}
/** Along a wide figure eight; after a swoop he joins it again little by little */
function fly(dt) {
    boss.path += dt;
    boss.spread = Math.min(1, boss.spread + dt);
    const home = {
        x: W / 2 + 96 * boss.spread * Math.sin(boss.path * 0.85),
        y: FLIGHT_Y + 8 * boss.spread * Math.sin(boss.path * 1.7),
    };
    if (!boss.glideFrom)
        return placeNyx(home.x, home.y);
    const k = Math.min(1, boss.clock / GLIDE_TIME);
    const ease = k * k * (3 - 2 * k);
    placeNyx(boss.glideFrom.x + (home.x - boss.glideFrom.x) * ease, boss.glideFrom.y + (home.y - boss.glideFrom.y) * ease);
}
/** Never the same move twice in a row, except the fireballs; the new ones debut as soon as they can */
function pickNyxMove() {
    if (boss.flying && !boss.opened.hatch && boss.hp <= HATCH_AT) {
        boss.opened.hatch = true;
        return 'hatch';
    }
    const late = boss.flying && boss.hp <= ERUPT_AT;
    if (late && !boss.opened.erupt) {
        boss.opened.erupt = true;
        return 'erupt';
    }
    if (boss.flying && boss.debuts.length)
        return boss.debuts.shift();
    const table = { ...(!boss.flying ? PERCH_TABLE : late ? LATE_TABLE : FLIGHT_TABLE) };
    dropLast(table, 'spit');
    return weighted(table);
}
function startNyxMove(move) {
    boss.move = boss.last = move;
    act(move);
    if (move === 'inhale') {
        boss.side = roll() < 0.5 ? -1 : 1;
        boss.gaze = boss.side;
        boss.sweep = 0;
        boss.scorched = boss.seared = null;
        playSound(90, INHALE_TIME, 'sawtooth', 420);
    }
    else if (move === 'gust') {
        boss.wind = roll() < 0.5 ? -1 : 1;
    }
    else if (move === 'hatch') {
        playDragonRoar();
    }
    else if (move === 'climb') {
        playSound(200, SOAR_TIME, 'sawtooth', 700);
    }
}
// ----- Fireballs -----
function spitFire() {
    const { x, y } = nyxMouth();
    throwFireball(x - 3, y, aimAt(x - 3, y, SPITFIRE_SPEED) * SPITFIRE_SPEED, SPITFIRE_SPEED, 'dragonfire', BOSS_FORCE);
    playPuff();
}
/** The fireballs that reach the ground leave it burning */
function moveBurning(dt) {
    for (const ball of fireballs) {
        if (!ball.burns || ball.dead || ball.y < HERO_Y + 20)
            continue;
        ball.dead = true;
        boss.burning.push({ x: ball.x + 3, t: 0 });
        playPuff();
    }
    for (const fire of boss.burning) {
        fire.t += dt;
        if (vulnerable() && hit(heroBox(), { x: fire.x - BURN_W / 2, y: HERO_Y, w: BURN_W, h: 30 }))
            hurt();
    }
    boss.burning = boss.burning.filter((fire) => fire.t < BURN_TIME);
}
// ----- Breath -----
/** Where the flame touches the ground */
const flameGround = () => (boss.side < 0 ? boss.sweep : W - boss.sweep);
/** Its axis at that height: it comes down slanting from the mouth */
function flameAt(y) {
    const mouth = nyxMouth();
    return mouth.x + (flameGround() - mouth.x) * clamp((y - mouth.y) / (HERO_Y + 26 - mouth.y), 0, 1);
}
const FLAME_REACH = 6; // how far from its axis a stone still stops it
/** It gives way only once the flame has gone past: until then it shelters */
function leaveScorched() {
    if (boss.seared)
        damageWall(boss.seared, HEAVY_FORCE);
    boss.scorched = boss.seared = null;
}
function burnWithBreath() {
    const x = flameAt(WALL_Y);
    if (boss.seared && (x < boss.seared.x - FLAME_REACH || x > boss.seared.x + WALL_W + FLAME_REACH))
        leaveScorched();
    boss.scorched = coverAt(x, FLAME_REACH) || null;
    if (boss.scorched) {
        boss.seared = boss.scorched;
        return;
    }
    const last = boss.charred[boss.charred.length - 1];
    if (!last || Math.abs(last.x - flameGround()) >= CHAR_STEP)
        boss.charred.push({ x: flameGround(), t: 0 });
    if (vulnerable() && hit(heroBox(), { x: flameAt(HERO_Y + 12) - FLAME_W / 2, y: HERO_Y, w: FLAME_W, h: 30 }))
        hurt();
}
// ----- Geysers -----
function moveGeysers(dt) {
    boss.geysers = runTraps(boss.geysers, { warn: GEYSER_WARN, live: GEYSER_TIME, after: GEYSER_FALL }, dt, () => playSound(90, 0.4, 'sawtooth', 380), (jet) => hit(heroBox(), { x: jet.x - GEYSER_W / 2, y: HERO_Y - 40, w: GEYSER_W, h: 70 }));
}
// ----- Wind -----
/** It pushes the ranger, without counting as his own step, and bends his arrows */
function blow(dt) {
    const to = clamp(heroX + boss.wind * GUST_PUSH * dt, 0, W - 32);
    lastHeroX += to - heroX;
    heroX = to;
    for (const shot of shots)
        shot.vx = (shot.vx || 0) + boss.wind * GUST_BEND * dt;
}
function dropEmber() {
    const x = Math.random() * (W + 80) - 40 - boss.wind * 90; // so that they reach the whole ground
    throwFireball(x, -8, boss.wind * CINDER_DRIFT, CINDER_FALL, 'cinder');
}
// ----- Dive -----
/** The lowest point: it wounds and brings down what it touches */
function landSwoop() {
    const box = { x: boss.mark - SWOOP_REACH, y: WALL_Y - 10, w: SWOOP_REACH * 2, h: HERO_Y + 30 - WALL_Y };
    razeStones(box);
    rumble(0.3, 1);
    if (vulnerable() && hit(box, heroBox()))
        hurt();
}
// ----- The young -----
const youngBox = ({ x, y }) => ({ x: x - YOUNG_W / 2, y: y - YOUNG_H / 2, w: YOUNG_W, h: YOUNG_H });
function openEgg({ x, y, home }) {
    boss.hatched++;
    boss.young.push({
        x,
        y,
        from: { x, y },
        home,
        t: 0,
        hp: YOUNG_HP,
        hurt: 0,
        wait: 1.8 + boss.hatched * 0.9,
    });
    boom(x, y, '#ff8a28');
    boom(x, y - 6, '#a04a50');
    playSound(520, 0.25, 'sawtooth', 900);
}
/** They hover in front of him, in the way of the arrows, and spit in turn */
function moveYoung(dt) {
    for (const one of boss.young) {
        one.t += dt;
        one.hurt -= dt;
        const k = Math.min(1, one.t / YOUNG_RISE);
        const ease = k * k * (3 - 2 * k);
        const sway = Math.max(0, one.t - YOUNG_RISE);
        one.x = one.from.x + (one.home - one.from.x) * ease + 24 * Math.sin(sway * 0.9);
        one.y =
            one.from.y + (YOUNG_Y - one.from.y) * ease - 34 * Math.sin(Math.PI * k) + 7 * Math.sin(sway * 2.3);
        one.wait -= dt;
        if (one.wait > 0)
            continue;
        one.wait = YOUNG_EVERY;
        const [x, y] = [one.x - 3, one.y + 6];
        throwFireball(x, y, aimAt(x, y, YOUNG_SPEED) * YOUNG_SPEED, YOUNG_SPEED, 'fire');
        playSound(620, 0.12, 'sawtooth', 240);
    }
}
function hurtYoung(one, damage) {
    one.hp -= damage;
    one.hurt = 0.1;
    if (one.hp > 0)
        return;
    boss.young = boss.young.filter((other) => other !== one);
    boom(one.x, one.y, '#ffd23f');
    playSound(420, 0.2, 'square', 70);
}
const youngAt = (box) => boss.young.find((one) => hit(box, youngBox(one)));
/** The arrow ends on one of his young */
function hitYoung(shot) {
    const one = youngAt(shot);
    if (!one)
        return false;
    shot.dead = true;
    good(shot, one.hp <= shot.pow ? FOE_POINTS : 0);
    playSound(260, 0.08, 'square', 120);
    hurtYoung(one, shot.pow);
    return true;
}
// ----- Armour -----
const wearing = (name) => boss.armour[name].at === null;
const piecesLeft = () => Object.keys(ARMOUR).filter(wearing);
/** How cracked a piece is, from 0 to 1: they all wear out from the first arrow, the next to fall faster */
const crackedBy = (name) => Math.min(1, (ARMOUR_HITS - boss.steel) / STEEL_STEP / (Object.keys(ARMOUR).indexOf(name) + 1));
/** Which part of him that box touches: chest, left, right, helm, body or wing */
function nyxPart(box) {
    if (absent())
        return null;
    const { x, y } = nyxOrigin();
    const middle = box.x + box.w / 2 - x;
    const inside = (reach, top, bottom) => Math.abs(middle) < reach + box.w / 2 && box.y < y + bottom && box.y + box.h > y + top;
    if (boss.flying) {
        if (inside(NYX_HALF, 40, 190))
            return 'body';
        return inside(NYX_WINGSPAN, 30, 112) ? 'wing' : null;
    }
    if (headLow() && inside(15, 60, 150))
        return 'helm';
    if (inside(PLATE_HALF, 60, 144))
        return 'chest';
    if (inside(SHOULDER_REACH, 74, 148))
        return middle < 0 ? 'left' : 'right';
    return inside(FOLDED_REACH, 50, 140) ? 'wing' : null;
}
/** On the column, wherever the arrow lands it is the armour that pays */
function hitNyxaroth(shot) {
    if (entering())
        return false;
    const part = nyxPart(shot);
    if (!part)
        return false;
    if (boss.flying) {
        hitBoss(shot);
        return true;
    }
    shot.dead = true;
    good(shot, 0);
    boom(shot.x + 3, shot.y, '#aab5d2');
    playSound(1100, 0.06, 'square', 420);
    hurtSteel(shot.pow * nyxForce(shot));
    return true;
}
function hurtSteel(damage) {
    if (untouchable() || boss.flying)
        return;
    boss.hurt = 0.1;
    boss.steel = Math.max(0, boss.steel - damage);
    if (piecesLeft().length > Math.ceil(boss.steel / STEEL_STEP))
        breakPlate(piecesLeft()[0]);
    if (!boss.steel)
        startWrath();
}
function breakPlate(name) {
    const { dx, dy } = ARMOUR[name];
    const { x, y } = nyxOrigin();
    boss.armour[name].at = 0;
    boom(x + dx, y + dy, '#f6d460');
    boom(x + dx, y + dy, '#aab5d2');
    rumble(0.2, 0.9);
    playSound(900, 0.45, 'square', 90);
}
/** The armour is all gone, and everything on the field stops. Whoever has lost hearts gets one back */
function startWrath() {
    if (boss.flying || entering())
        return;
    boss.steel = 0;
    piecesLeft().forEach(breakPlate);
    shots = [];
    fireballs = [];
    bomb = null;
    Object.assign(boss, {
        burning: [],
        charred: [],
        geysers: [],
        scorched: null,
        seared: null,
        gaze: 0,
        released: false,
    });
    if (lives < START_LIVES)
        gainHeart(heroX + 16, HERO_Y - 14);
    act('gloom');
}
/** Half on the wings in flight, double on the chest while he charges the breath */
function nyxForce(shot) {
    if (boss.flying && nyxPart(shot) === 'wing')
        return 0.5;
    return throatLit() && Math.abs(shot.x + shot.w / 2 - bossCenter()) < PLATE_HALF ? 2 : 1;
}
/** Our explosive: four hits to the armour, or to him if he no longer has it */
function blastNyxaroth(near, box) {
    if (!nyxPart(box) && !near(boss))
        return;
    if (boss.flying)
        damageBoss(BOMB_DMG);
    else
        hurtSteel(BOMB_DMG);
}
/** The blast also lights up the night and burns the young nearby */
function lightNight(near) {
    boss.flare = FLARE_TIME;
    for (const one of boss.young)
        if (near(youngBox(one)))
            hurtYoung(one, BOMB_DMG);
}
// ----- The finale: seconds from the last hit, then sounds and shakes. The drawing is in render/nyxaroth.js -----
// he backs away, tries to light his fire and cannot, roars in pain, slumps and falls into the lava; then dawn breaks
const NYXAROTH_FINALE = {
    away: 1.5,
    sputter: 3.3,
    pain: 3.8,
    slump: 5.1,
    fall: 6.1,
    splash: 6.85,
    dawn: 7.6,
    day: 9.2,
    end: 9.8,
};
/** [second, what happens] */
const NYXAROTH_CUES = [
    [NYXAROTH_FINALE.away, () => playSound(90, 1.7, 'sawtooth', 380)],
    ...[0, 0.16, 0.32].map((late) => [
        NYXAROTH_FINALE.sputter + late,
        () => playSound(300 - late * 400, 0.12, 'square', 60),
    ]),
    [
        NYXAROTH_FINALE.pain,
        () => {
            playDragonRoar();
            quake = 1.1;
        },
    ],
    [NYXAROTH_FINALE.fall, () => playSound(500, 0.75, 'sawtooth', 50)],
    [NYXAROTH_FINALE.splash, () => rumble(0.5, 1)],
    [NYXAROTH_FINALE.splash + 0.1, () => playSound(140, 1.1, 'sawtooth', 35)],
    [NYXAROTH_FINALE.dawn, () => playSound(330, 1.4, 'triangle', 660)],
];
// ----- The sheet -----
const nyxarothBoss = {
    w: NYX_HALF * 2,
    hp: 90,
    y: PERCH_Y + NYX_BODY,
    song: 'king',
    state: nyxarothState,
    enter: enterNyxaroth,
    move: moveNyxaroth,
    entrance: ['omen', 'land', 'fold', 'howl', 'reveal', 'gloom', 'rage', 'kindle', 'blaze', 'part'],
    absent: ['stoop'],
    arrowStops: [hitYoung, hitNyxaroth],
    bombStops: [youngAt, nyxPart],
    force: nyxForce,
    blast: lightNight,
    blastHit: blastNyxaroth,
    finale: {
        times: NYXAROTH_FINALE,
        cues: NYXAROTH_CUES,
        scatter: () => boss.young.map(({ x, y }) => [x, y, '#ffd23f']),
        clear: () => ({ burning: [], geysers: [], young: [] }),
    },
};
