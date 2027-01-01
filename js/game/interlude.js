"use strict";
// Fantasy Invaders: the break between one wave and the next
const FIREWORKS_TIME = 7; // seconds
const FIREWORKS = ['#ffd23f', '#ff5a64', '#3fe08a', '#8fe3ff', '#fff'];
let clearTime = 0; // how long the break has lasted
let leaving = 0; // fade toward the next wave: 0 until the confirmation comes
let fade = 0;
let fallen = null; // the boss just defeated, as it is at the end of its finale: what is left is still drawn
let shown = 0; // bonus rows already shown
function waveClear() {
    score += 50 * wave;
    bonus.unshift([tr('wave', wave), `+${50 * wave}`]);
    for (const b of fireballs)
        boom(b.x, b.y, '#ff8a1e');
    shots = [];
    fireballs = [];
    bomb = null;
    state = 'clear';
    shown = 0;
    clearTime = 0;
    leaving = 0;
    checkpoint();
    fanfare(fallen ? 'fanBoss' : 'fanWave', fallen ? 0.125 : 0.14);
}
const canConfirm = () => summaryReady(clearTime, bonus.length);
function confirmNextWave() {
    if (leaving || !canConfirm())
        return;
    leaving = FADE;
    stopFanfare();
}
/** The game stays here, with the ranger moving, until it is confirmed */
function updateClear(dt) {
    clearTime += dt;
    flash -= dt;
    moveHero(dt);
    moveDrops(dt);
    moveParticles(dt);
    moveNotes(dt);
    const ready = summaryRows(clearTime, bonus.length);
    if (ready > shown) {
        shown = ready;
        playSound(700 + ready * 150, 0.12, 'triangle');
    }
    if (fallen && clearTime < FIREWORKS_TIME && Math.random() < dt * 5)
        launchFirework();
    if (!leaving)
        return;
    leaving -= dt;
    if (leaving > 0)
        return;
    leaving = 0;
    if (isLastBoss(fallen))
        return win();
    nextWave();
    state = 'play';
    fade = FADE;
}
function launchFirework() {
    const x = view.left + 30 + Math.random() * (view.width - 60);
    boom(x, 50 + Math.random() * 180, pick(FIREWORKS));
}
