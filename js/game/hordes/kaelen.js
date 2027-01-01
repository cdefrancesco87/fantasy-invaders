"use strict";
// Fantasy Invaders: the horde of Kaelen's zone. Its sheet is at the bottom, explained in js/game/roster.js
// In Kaelen's zone one crossbowman at a time takes aim (the line shows) and fires a fast bolt
const AIM_FIRST = 4;
const AIM_EVERY = 5;
const BOLT_AIM = 0.7;
const FOE_BOLT_SPEED = 240;
let aimer = null; // x is the point aimed at, fixed when it starts
let aimWait = AIM_FIRST;
function resetAim() {
    aimer = null;
    aimWait = AIM_FIRST;
}
/** The ranger has been hit: the bolt does not set off */
function dropAim() {
    if (!aimer)
        return;
    aimer = null;
    aimWait = AIM_EVERY;
}
/** He aims at where the ranger is now */
function startAim(f) {
    aimer = { f, x: heroX + 16, t: 0 };
}
function moveAim(dt) {
    if (!aimer) {
        aimWait -= dt;
        if (aimWait > 0)
            return;
        const ready = foesOf('crossbow', 120);
        if (ready.length)
            startAim(pick(ready));
        return;
    }
    const { f, x } = aimer;
    aimer.t += dt;
    if (foes.includes(f) && aimer.t < BOLT_AIM)
        return;
    if (foes.includes(f)) {
        const from = f.x + 11;
        const y = f.y + 22;
        throwFireball(from - 3, y, ((x - from) / (HERO_Y - y)) * FOE_BOLT_SPEED, FOE_BOLT_SPEED, 'bone');
        playSound(700, 0.08, 'square', 200);
    }
    aimer = null;
    aimWait = AIM_EVERY;
}
// ----- The sheet -----
const kaelenHorde = {
    rows: ['crow', 'scarecrow', 'crossbow', 'wolf', 'pavise'],
    moves: [moveAim],
    reset: resetAim,
    drop: dropAim,
};
