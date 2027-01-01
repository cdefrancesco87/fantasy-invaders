"use strict";
// Grizzak, the Thief King: he comes out of the shadow, sneaks around, dodges, vanishes and throws knives
const EMERGE_TIME = 2.4; // shadow, eyes, a step forward
const LAUGH_TIME = 1.5; // the snicker, before the music starts
const REVEAL_TIME = 1; // he throws his cloak open
const SHROUD_TIME = 0.9; // closed in the cloak: that is the warning
const STALK_TIME = 0.85; // running pause between one attack and the next
const STALK_SPEED = 70;
const SLIDE_SPEED = 0.6; // he drags himself: a fraction of his speed
// The three shadows: only one is him, the others twitch
const SPOTS = [40, 160, 280]; // centres: each in front of a gap
const HIDE_TIME = 3;
const DECOY_BLADES = [-35, 0, 35];
const STUN_TIME = 1.1; // out of the shadow, exposed
const STUN_HITS = 3; // hits he takes before getting back up
const RAGE_ROAR = 0.7;
const RAGE_TIME = 6; // faster, with two knives
// Thief: he goes to destroy some bonuses
const SMASH_CHANCE = 0.5;
const LOOT_FIRST = 5;
const LOOT_EVERY = 20;
const STEAL_SPEED = 130;
const STEAL_FLOOR = 250; // lower than this he gives up
// Traps on the ground: three at a time, with one of these placement rhythms (seconds)
const TRAP_PATTERNS = [
    [0, 1, 2],
    [0, 1, 1],
];
const TRAP_WARN = 2;
const TRAP_LIVE = 0.35;
const TRAP_W = 22;
// Shield of minions: offset of each one from the boss's centre
const GUARD_SPOTS = [-24, 0, 24];
const DODGE_TIME = 0.22;
const DODGE_SPEED = 230;
const FAST_DODGE = 330; // from half health down
const FAST_STALK = 1.7; // how much he speeds up from 25%
const DODGE_PAUSE = 1.6; // after a dodge he stays exposed
const DODGE_SIGHT = 60; // how far below himself he sees an arrow coming
const VANISH_TIME = 0.4;
const APPEAR_TIME = 0.6; // the ambush: shadow and eyes above the ranger
const WINDUP_TIME = 0.35; // the knife raised
const FAN_WINDUP_TIME = 0.6; // he shakes before the fan
const THROW_TIME = 0.25;
const RECOVER_TIME = 0.6;
const KNIFE_SPEED = 170;
const KNIFE_GAP = 0.22; // between the first knife and the second
/** A volley: at which second each blade comes out, how far it veers sideways and how fast it is */
const volley = (start, gap, offs, speed = KNIFE_SPEED) => offs.map((off, i) => ({ at: start + gap * i, off, speed }));
// After the dodge: from the centre outward
const FAN_VOLLEY = [...volley(0, 0, [0]), ...volley(0.12, 0, [-35, 35]), ...volley(0.3, 0, [-70, 70], 195)];
// From the cloak: sweep, slow wall all together, fast sweep the other way
const CLOAK_VOLLEY = [
    ...volley(0, 0.08, [-100, -60, -20, 20, 60, 100], 155),
    ...volley(0.8, 0, [-80, -40, 0, 40, 80], 120),
    ...volley(1.25, 0.06, [110, 70, 30, -10, -50, -90], 200),
];
const HAND_GAP = 16; // distance of each hand from the centre
/**
 * Weight of each move by health left (the first row from the top applies).
 * knife knife, cloak fan, vanish three shadows, traps traps, guards shield of minions.
 */
const MOVE_TABLE = [
    { above: 0.6, knife: 100 },
    { above: 0.5, knife: 65, cloak: 35 },
    { above: 0.25, knife: 45, cloak: 35, vanish: 20 },
    { above: 0.2, knife: 35, cloak: 25, vanish: 15, traps: 25 },
    { above: -1, knife: 30, cloak: 25, vanish: 10, traps: 20, guards: 15 },
];
/** When furious he mostly throws, with two knives */
const RAGE_TABLE = { knife: 60, cloak: 40 };
function pickMove() {
    const row = weightsNow(MOVE_TABLE);
    const table = boss.rage > 0 ? { ...RAGE_TABLE, traps: row.traps } : row;
    // never the same special move twice in a row, nor what is still under way
    dropLast(table, 'knife');
    if (boss.guards.length)
        delete table.guards;
    if (boss.pending.length || boss.traps.length)
        delete table.traps;
    return weighted(table);
}
const stalkTime = () => (boss.rage > 0 ? 0.5 : secondPhase() ? 0.7 : STALK_TIME);
const windupTime = () => boss.move === 'fan' ? FAN_WINDUP_TIME : boss.rage > 0 && boss.move === 'knife' ? 0.25 : WINDUP_TIME;
/** The only poses that keep the blades still to come out, and the arm stretched over the loot */
const VOLLEY_POSES = ['throw', 'burst'];
const REACH_POSES = ['steal', 'return'];
const grizzakState = () => ({
    v: STALK_SPEED,
    move: 'knife',
    hand: -1,
    vanished: false, // he has already vanished at least once
    lootIn: LOOT_FIRST,
    traps: [],
    pending: [], // traps still to be placed
    trapClock: 0,
    spent: 0,
    spot: 0,
    stunHits: 0,
    rage: 0,
    dodgeWait: 0,
    dodgeDir: 1,
});
function enterGrizzak() {
    act('emerge');
    playSound(60, EMERGE_TIME, 'sawtooth', 110);
}
function moveGrizzak(dt, was) {
    boss.dodgeWait -= dt;
    boss.rage -= dt;
    if (playPose(THIEF_ENTRANCE, dt, was))
        return;
    crossThresholds();
    dealLoot(dt);
    moveTraps(dt);
    fightPose(THIEF_ACTS, dt, was);
    boss.y = boss.base + boss.reach;
}
const THIEF_ENTRANCE = {
    emerge() {
        if (boss.clock < EMERGE_TIME)
            return;
        act('laugh');
        playLaugh();
    },
    laugh() {
        if (boss.clock >= LAUGH_TIME)
            unveil(220, 0.6, 'sawtooth', 880);
    },
    reveal() {
        if (boss.clock >= REVEAL_TIME)
            act('stalk');
    },
};
/** The blades of the volley set off one by one; then he catches his breath */
function finishVolley() {
    fireVolley();
    if (!boss.volley.length && boss.clock >= THROW_TIME)
        act('recover');
}
const THIEF_ACTS = {
    stalk,
    steal,
    return: climbBack,
    stunned() {
        if (boss.clock >= STUN_TIME)
            enrage();
    },
    rage() {
        if (boss.clock < RAGE_ROAR)
            return;
        boss.rage = RAGE_TIME;
        act('stalk');
    },
    dodge(dt) {
        slide((secondPhase() ? FAST_DODGE : DODGE_SPEED) * boss.dodgeDir * dt);
        if (boss.clock < DODGE_TIME)
            return;
        // from 60% down he can answer with a fan
        if (life() <= 0.6 && roll() < (secondPhase() ? 0.6 : 0.4))
            windUp('fan');
        else
            act('stalk');
    },
    shroud() {
        if (boss.clock < SHROUD_TIME)
            return;
        act('burst');
        startVolley(CLOAK_VOLLEY);
    },
    burst: finishVolley,
    vanish() {
        if (boss.clock >= VANISH_TIME)
            hide();
    },
    hide() {
        if (boss.clock >= HIDE_TIME)
            ambush([0, 1, 2].filter((i) => i !== boss.spot));
    },
    appear() {
        if (boss.clock >= APPEAR_TIME)
            windUp('knife');
    },
    windup() {
        if (boss.clock < windupTime())
            return;
        act('throw');
        grizzakStrike();
    },
    throw: finishVolley,
    recover() {
        if (boss.clock >= RECOVER_TIME)
            act('stalk');
    },
};
/** He drags himself sideways from one side to the other */
function stalk(dt) {
    const step = boss.v * SLIDE_SPEED * (life() <= 0.25 ? FAST_STALK : 1) * dt;
    boss.walked += step;
    slide(step * direction);
    if (wantedDrop()) {
        act('steal');
        return playSound(500, 0.2, 'square', 1200);
    }
    if (dodge() || boss.clock < stalkTime())
        return;
    perform(pickMove());
}
function perform(move) {
    boss.last = move;
    if (move === 'vanish')
        vanish();
    else if (move === 'cloak') {
        act('shroud');
        playSound(200, 0.8, 'triangle', 700);
    }
    else {
        if (move === 'traps')
            startTraps();
        windUp(move);
    }
}
function vanish() {
    boss.vanished = true;
    act('vanish');
    playSound(600, 0.4, 'sine', 90);
}
/** He splits into three shadows: where he really is is random */
function hide() {
    boss.vanished = true;
    shots = []; // the arrows in flight do not choose in the player's place
    boss.spot = (Math.random() * SPOTS.length) | 0;
    boss.x = SPOTS[boss.spot] - boss.w / 2;
    act('hide');
    playSound(150, 0.5, 'sine', 600);
}
/** Did the arrow end on a fake shadow? Then the trap goes off */
function hitDecoy(shot) {
    if (boss.act !== 'hide')
        return false;
    const i = SPOTS.findIndex((x) => hit(shot, { x: x - boss.w / 2, y: boss.y, w: boss.w, h: boss.h }));
    if (i < 0 || i === boss.spot)
        return false;
    shot.dead = true;
    ambush([i]);
    return true;
}
/** The marked shadows burst into blades, and he reappears above the ranger */
function ambush(decoys) {
    const y = boss.y + boss.h / 2;
    for (const i of decoys) {
        const aim = aimAt(SPOTS[i] - 3, y, KNIFE_SPEED) * KNIFE_SPEED;
        for (const off of DECOY_BLADES)
            throwKnife(SPOTS[i] - 3, y, aim + off, KNIFE_SPEED);
        boom(SPOTS[i], y, '#b08cff');
    }
    boss.x = clamp(heroX + 16 - boss.w / 2, 4, W - boss.w - 4);
    act('appear');
    playSound(900, 0.3, 'sawtooth', 90);
}
/** The real one hit: stunned, then furious. The first time he reaches half health, he vanishes at once */
function grizzakHit(damage) {
    if (boss.act === 'hide') {
        act('stunned');
        boss.stunHits = 0;
        playSound(1200, 0.4, 'square', 200);
    }
    else if (boss.act === 'stunned') {
        boss.stunHits += Math.min(1, damage); // the explosive counts as one
        if (boss.stunHits >= STUN_HITS)
            enrage();
    }
    else if (!boss.vanished && life() <= 0.5)
        vanish();
}
function enrage() {
    act('rage');
    playSound(180, 0.6, 'sawtooth', 520);
}
/** He raises the knives before throwing them */
function windUp(move) {
    boss.move = move;
    if (move === 'knife')
        boss.hand = -boss.hand;
    act('windup');
    playSound(1400, 0.15, 'triangle', 2200);
}
/** He sidesteps if he is about to be hit and has caught his breath */
function dodge() {
    if (boss.dodgeWait > 0)
        return false;
    const threat = shots.find((s) => !s.seen &&
        s.x < boss.x + boss.w &&
        s.x + s.w > boss.x &&
        s.y > boss.y &&
        s.y - boss.y - boss.h < DODGE_SIGHT);
    if (!threat)
        return false;
    threat.seen = true; // he decides only once per arrow
    if (roll() >= bossCard().dodgeChance())
        return false; // only who dodges comes here
    // away from the arrow, unless the wall is on that side
    let side = threat.x + threat.w / 2 < boss.x + boss.w / 2 ? 1 : -1;
    if (side > 0 ? boss.x > W - boss.w - 50 : boss.x < 50)
        side = -side;
    boss.dodgeDir = side;
    boss.dodgeWait = secondPhase() ? 1.1 : DODGE_PAUSE;
    act('dodge');
    playSound(900, 0.15, 'sine', 300);
    return true;
}
/** The throw: a knife from the hand whose turn it is, a fan, or a whistle for the minions */
function grizzakStrike() {
    if (boss.move === 'guards')
        return callGuards();
    if (boss.move === 'traps')
        return; // he places them while he keeps moving
    if (boss.move === 'fan')
        return startVolley(FAN_VOLLEY);
    // two in a row from the hand whose turn it is (when furious the first is double); the second aims again
    const first = boss.rage > 0 ? [-18, 18] : [0];
    const blades = [...volley(0, 0, first), ...volley(KNIFE_GAP, 0, [0])].map((blade) => ({
        ...blade,
        aimed: true,
    }));
    startVolley(blades, boss.hand * HAND_GAP);
}
/** The fan's aim is taken only once, at the start: that way you can move out of the volley */
function startVolley(blades, hand = 0) {
    const x = boss.x + boss.w / 2 - 3 + hand;
    const y = boss.y + boss.h / 2;
    boss.aim = aimAt(x, y, KNIFE_SPEED);
    boss.hold = { x, y };
    boss.volley = [...blades];
    fireVolley();
}
function throwKnife(x, y, vx, vy, force) {
    throwFireball(x, y, vx, vy, 'knife', force);
    if (secondPhase())
        fireballs[fireballs.length - 1].bounces = 1;
}
// ----- Health thresholds: what he does as soon as he passes them -----
// The moves that debut at a threshold: the lowest takes precedence
const DEBUTS = [
    ['guards', 0.2],
    ['traps', 0.25],
    ['cloak', 0.6],
];
function crossThresholds() {
    if (!['stalk', 'recover'].includes(boss.act))
        return;
    const debut = debutNow(DEBUTS);
    if (debut)
        perform(debut);
}
// ----- Thief: he goes to destroy certain bonuses -----
function dealLoot(dt) {
    boss.lootIn -= dt;
    if (boss.lootIn > 0 || drops.length)
        return;
    boss.lootIn = LOOT_EVERY;
    const x = 20 + Math.random() * (W - 60);
    drops.push({ type: pick(usefulDrops()), x, t: 0, y: boss.base, w: 18, h: 20 });
}
/** The bonus he has decided to destroy: for each one he draws lots only once */
function wantedDrop() {
    return drops.find((d) => {
        if (d.dead || d.y >= STEAL_FLOOR)
            return false;
        d.wanted ??= roll() < SMASH_CHANCE;
        return d.wanted;
    });
}
/** He comes down on the bonus; while he does he does not dodge */
function steal(dt) {
    const prize = wantedDrop();
    if (!prize)
        return act('return');
    const dx = prize.x + prize.w / 2 - boss.x - boss.w / 2;
    const dy = prize.y + prize.h / 2 - boss.base - boss.reach - boss.h / 2;
    const step = Math.min(1, (STEAL_SPEED * dt) / (Math.hypot(dx, dy) || 1));
    boss.x += dx * step;
    boss.reach += dy * step;
    boss.walked += STEAL_SPEED * dt;
    direction = dx < 0 ? -1 : 1;
    if (Math.hypot(dx, dy) > 14)
        return;
    drops = drops.filter((d) => d !== prize);
    boom(prize.x + 9, prize.y + 10, '#ff6a3a');
    boom(prize.x + 9, prize.y + 10, '#fff');
    act('return');
    playSound(240, 0.3, 'sawtooth', 60);
}
function climbBack(dt) {
    boss.reach = Math.max(0, boss.reach - STEAL_SPEED * dt);
    if (boss.reach === 0)
        act('stalk');
}
/** Hit while he was going to destroy it: he gives up on that bonus for good */
function interruptSteal() {
    if (boss.act !== 'steal')
        return;
    const prize = wantedDrop();
    if (prize)
        prize.wanted = false;
    act('return');
}
// ----- Traps on the ground: a glint where the ranger is, then the blades -----
function startTraps() {
    boss.pending = [...TRAP_PATTERNS[(roll() * TRAP_PATTERNS.length) | 0]];
    boss.trapClock = 0;
}
function moveTraps(dt) {
    // places those whose time has come, each where the ranger is at that instant
    while (boss.pending.length && boss.pending[0] <= boss.trapClock + 1e-6) {
        boss.pending.shift();
        plantTrap(heroX + 16);
    }
    boss.trapClock += dt;
    const live = runTraps(boss.traps, { warn: TRAP_WARN, live: TRAP_LIVE }, dt, () => playSound(1300, 0.15, 'sawtooth', 200), (trap) => Math.abs(heroX + 16 - trap.x) < TRAP_W / 2 + 8);
    boss.spent += boss.traps.length - live.length;
    boss.traps = live;
}
function plantTrap(x) {
    boss.traps.push({ x: clamp(x, TRAP_W / 2, W - TRAP_W / 2), t: 0 });
    playSound(700, 0.1, 'triangle', 1400);
}
// ----- Shield of minions: they stand in front of him and take the arrows -----
function callGuards() {
    boss.guards = GUARD_SPOTS.map((dx) => ({ dx }));
    playSound(1500, 0.35, 'square', 900);
}
/** Throws the blades whose time has come */
function fireVolley() {
    while (boss.volley.length && boss.volley[0].at <= boss.clock) {
        const { off, speed, aimed: again } = boss.volley.shift(); // the loop checks there is one
        const { x, y } = boss.hold;
        throwKnife(x, y, (again ? aimAt(x, y, speed) : boss.aim) * speed + off, speed, again ? BOSS_FORCE : 1); // the aimed knife is his normal shot
        playSound(900, 0.06, 'sawtooth', 300);
    }
}
// ----- The finale: seconds from the last hit, then sounds and shakes. The drawing is in render/grizzak.js -----
// his loot falls from his cloak, he bends to pick up the crown and falls
const GRIZZAK_FINALE = { spill: 0.5, stoop: 1.7, slip: 2.3, fall: 2.6, land: 3.2, settle: 4.3, end: 4.8 };
/** Grizzak's loot: how far it falls sideways, when, and whether it ends up off the walkway */
const LOOT = [
    { art: 'coin', dx: -20, at: 0 },
    { art: 'quiver', dx: -34, at: 0.08 },
    { art: 'gem', dx: 24, at: 0.16, deep: true },
    { art: 'coin', dx: -12, at: 0.24, deep: true },
    { art: 'goblet', dx: 34, at: 0.32 },
    { art: 'rune', dx: -46, at: 0.4, deep: true },
    { art: 'coin', dx: 44, at: 0.46, deep: true },
    { art: 'gem', dx: -27, at: 0.54 },
    { art: 'crown', dx: 15, at: 0.62 },
];
const LOOT_FLIGHT = 0.45;
/** [second, what happens] */
const GRIZZAK_CUES = [
    ...LOOT.map(({ at }, i) => [
        GRIZZAK_FINALE.spill + at + LOOT_FLIGHT,
        () => playSound(1300 + (i % 3) * 350, 0.14, 'triangle', 2100),
    ]),
    [GRIZZAK_FINALE.slip, () => playSound(500, 0.25, 'square', 1500)],
    [GRIZZAK_FINALE.fall, () => playSound(1500, 0.6, 'square', 180)],
    [GRIZZAK_FINALE.land, () => playThud(1)],
];
// ----- The sheet -----
const grizzakBoss = {
    w: 48,
    hp: 30,
    y: 72,
    song: 'ruins',
    state: grizzakState,
    enter: enterGrizzak,
    move: moveGrizzak,
    entrance: ['emerge', 'laugh', 'reveal'],
    immune: ['vanish', 'appear', 'rage'],
    hidden: ['vanish', 'hide', 'appear'],
    dodgeChance: () => (secondPhase() ? 0.75 : 0.6),
    arrowStops: [hitDecoy],
    bombStops: [],
    /** Hit while he vanishes, reappears or roars he would lose nothing: the charge is not spent */
    blast(near) {
        if (untouchable() && near(boss))
            charge = BOMB_HITS;
    },
    beforeHit: interruptSteal,
    onHit: grizzakHit,
    finale: {
        times: GRIZZAK_FINALE,
        cues: GRIZZAK_CUES,
        clear: () => ({ traps: [], pending: [] }),
    },
};
