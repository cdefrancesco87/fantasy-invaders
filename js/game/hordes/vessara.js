"use strict";
// Fantasy Invaders: the horde of Vessara's zone. Its sheet is at the bottom, explained in js/game/roster.js
// In Vessara's zone one widow at a time leaves the horde: she drops on her thread, spits and climbs back
const DANGLE_FIRST = 5; // seconds from the start of the wave
const DANGLE_EVERY = 7;
const DANGLE_Y = 230; // well above the barricades
const DANGLE_SPEED = 90;
const DANGLE_AIM = 0.6; // she stops before spitting: time to hit her or move away
const DANGLE_STAY = 1.2;
const DANGLE_SPIT = 130;
let dangle = null;
let dangleWait = DANGLE_FIRST;
function resetDangle() {
    dangle = null;
    dangleWait = DANGLE_FIRST;
}
/** f.drop is how far she has come down below her place; f.y includes it, so arrows hit her where she is */
function moveDangle(dt) {
    if (!dangle) {
        dangleWait -= dt;
        if (dangleWait > 0)
            return;
        const ready = foesOf('weaver', HERO_Y - DANGLE_Y + 40);
        if (ready.length)
            dangle = { f: pick(ready), t: 0, spat: false, up: false };
        return;
    }
    const { f } = dangle;
    if (!foes.includes(f))
        return endDangle();
    const drop = f.drop || 0;
    if (dangle.up) {
        const step = Math.min(drop, DANGLE_SPEED * dt);
        f.drop = drop - step;
        f.y -= step;
        if (f.drop <= 0)
            endDangle();
        return;
    }
    const step = Math.max(0, Math.min(DANGLE_Y - f.y, DANGLE_SPEED * dt));
    if (step > 0) {
        f.drop = drop + step;
        f.y += step;
        return;
    }
    dangle.t += dt;
    if (!dangle.spat && dangle.t >= DANGLE_AIM) {
        dangle.spat = true;
        const x = f.x + 8;
        const y = f.y + 22;
        const vx = ((target(y, DANGLE_SPIT) - x - 3) / Math.max(60, HERO_Y - y)) * DANGLE_SPIT;
        throwFireball(x, y, Math.max(-90, Math.min(90, vx)), DANGLE_SPIT, 'venom');
        playSound(300, 0.12, 'sawtooth', 90);
    }
    if (dangle.t >= DANGLE_STAY)
        dangle.up = true;
}
/** The ranger has been hit: if she has not spat yet she climbs back */
function dropDangle() {
    if (dangle)
        dangle.up = true;
}
function endDangle() {
    dangle = null;
    dangleWait = DANGLE_EVERY;
}
// ----- The sheet -----
const vessaraHorde = {
    rows: ['cavebat', 'wrapped', 'spitter', 'weaver', 'armored'],
    moves: [moveDangle],
    reset: resetDangle,
    drop: dropDangle,
};
