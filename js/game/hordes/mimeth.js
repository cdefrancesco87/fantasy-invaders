"use strict";
// Fantasy Invaders: the horde of Mimeth's zone. Its sheet is at the bottom, explained in js/game/roster.js
// In Mimeth's zone the copies have two moves, in turn. The echo: they send the ranger's shots back down the columns
// they came from. The mask change: a copy uses its zone's attack, with its warning
const MIMIC_FIRST = 5;
const MIMIC_EVERY = 7;
const ECHO_WARN = 0.6; // the copy lights up
const ECHO_STEP = 0.2;
const ECHO_SPEED = 150;
const ECHO_MEMORY = 2.5; // how long it remembers a shot
const ECHO_MOST = 5;
let mimicTurn = 'echo';
let mimicWait = MIMIC_FIRST;
let heard = [];
let echo = null; // list: the columns
function resetMimics() {
    mimicTurn = 'echo';
    mimicWait = MIMIC_FIRST;
    heard = [];
    echo = null;
}
function dropEcho() {
    heard = [];
    echo = null;
    mimicWait = Math.max(mimicWait, MIMIC_EVERY);
}
const FAKES = ['falsearmored', 'falsewarrior', 'falsecrossbow', 'falseguard', 'falsesquire'];
const fakes = () => foes.filter((f) => FAKES.some((kind) => kind === f.kind) && f.y < HERO_Y - 140);
/** The masks that can be worn now: the fan wants standing cover */
const masks = () => ['falsesquire', 'falsecrossbow', 'falsewarrior'].filter((kind) => foesOf(kind, 140).length && (kind !== 'falsewarrior' || walls.some((k) => k.hp > 0)));
const otherMimic = (move) => (move === 'echo' ? 'mask' : 'echo');
function nextMimic() {
    if (!fakes().length)
        return null;
    const can = { echo: heard.length > 0, mask: masks().length > 0 };
    return nextTurn(mimicTurn, otherMimic(mimicTurn), can);
}
const mimicBusy = () => !!echo || !!maceWall || !!barrage || !!aimer;
/** It is the copies' turn (now, in flight or coming): the horde does not shoot */
const mimicTime = () => fakes().length > 0 &&
    (mimicBusy() || fireballs.some((b) => b.look === 'echo') || (mimicWait <= 0 && !!nextMimic()));
function wearMask() {
    const kind = pick(masks());
    const ready = foesOf(kind, 140);
    const f = pick(ready);
    if (kind === 'falsesquire')
        startMaceWall(ready);
    else if (kind === 'falsecrossbow')
        startAim(f);
    else
        startBarrage(f);
}
function moveMimics(dt) {
    if (!fakes().length)
        return dropEcho();
    for (const s of shots) {
        if (s.heard)
            continue;
        s.heard = true;
        const x = s.x + s.w / 2;
        // a single column for nearby shots
        heard = [...heard.filter((h) => Math.abs(h.x - x) > 16), { x, age: 0 }].slice(-ECHO_MOST);
    }
    for (const h of heard)
        h.age += dt;
    heard = heard.filter((h) => h.age < ECHO_MEMORY);
    if (echo) {
        if (!foes.includes(echo.f))
            echo.f = fakes()[0];
        echo.t -= dt;
        if (echo.t > 0)
            return;
        throwFireball(echo.list.shift() - 3, echo.f.y + 22, 0, ECHO_SPEED, 'echo');
        playSound(820, 0.08, 'triangle', 420);
        echo.t = ECHO_STEP;
        if (!echo.list.length)
            echo = null;
        return;
    }
    if (mimicBusy())
        return;
    mimicWait -= dt;
    if (mimicWait > 0 || fireballs.length)
        return; // first the shots already in flight end
    const move = nextMimic();
    if (!move)
        return;
    mimicWait = MIMIC_EVERY;
    mimicTurn = otherMimic(move);
    if (move === 'mask')
        return wearMask();
    echo = { f: pick(fakes()), t: ECHO_WARN, list: heard.map((h) => h.x) };
    heard = [];
}
// ----- The sheet -----
const mimethHorde = {
    rows: FAKES,
    moves: [moveAim, moveMaces, moveBarrage, moveMimics], // the masks use the moves of the zones they come from
    busy: () => wallTime() || barrageTime() || mimicTime(),
    reset: resetMimics,
    drop() {
        dropAim();
        dropMaceWall();
        dropBarrage();
        dropEcho();
    },
    warnings: () => [...warning(barrage, BARRAGE_WARN), ...warning(echo, ECHO_WARN), ...maceWarnings()],
};
