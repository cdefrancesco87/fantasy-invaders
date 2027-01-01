"use strict";
// Fantasy Invaders: who passes across the field: the heart fairy (gives a heart back) and the golden beetle (gives points)
// Heart fairy: it crosses the field above the horde or the boss, at most one hit per wave
const HEART_CHANCE = [0, 0.7, 0.3, 0.25]; // chance that it shows up in a wave, by the hearts left; from 4 up never
const HEART_FIRST = 4; // seconds from the start of the wave
const HEART_RETURN = 8; // if it leaves unharmed, how long until it passes again
const HEART_SPEED = 55;
const HEART_Y = 32; // the corridor between the health bar and the heads of bosses and monsters
// Golden beetle: it crosses the field from right to left, below the horde, and gives points for every arrow
const GOLD_CHANCE = 0.3; // per wave
const GOLD_FIRST = [4, 12]; // it arrives between these seconds
const GOLD_SPEED = 45; // about 7 and a half seconds from one edge to the other
const GOLD_BOB = 8;
const GOLD_POINTS = 100; // per hit, multiplied by the combo
const GOLD_FLOOR = 290; // it does not go any lower
const GOLD_ROOM = 70; // room needed below the horde
const NOTE_TIME = 0.8;
let passers = [];
let notes = []; // texts rising from the point hit: { x, y, t, text }, without text it is a heart
let heartLuck = 1; // a single roll of the die per wave: if hearts are lost the threshold rises and may be enough
let heartWait = 0;
let goldWait = 0;
/** The sheet of every kind of passer */
const PASSERS = {
    heart: { points: FOE_POINTS, move: (o, dt) => crossOver(o, dt), reward: (o) => freeHeart(o) },
    gold: { points: GOLD_POINTS, move: (o, dt) => flutter(o, dt), reward: (o) => payGold(o) },
};
function resetPassers() {
    passers = [];
    notes = [];
    heartLuck = Math.random();
    heartWait = HEART_FIRST;
    const [from, to] = GOLD_FIRST;
    goldWait = Math.random() < GOLD_CHANCE ? from + Math.random() * (to - from) : Infinity;
}
/** Highest height the beetle can be at: just below the horde */
const goldTop = () => Math.max(60, ...foes.map((f) => f.y - (f.drop || 0) + f.h + 8));
function movePassers(dt) {
    if (foes.length || (boss && !entering()))
        callPassers(dt);
    for (const o of passers) {
        o.t += dt;
        o.hurt -= dt;
        PASSERS[o.kind].move(o, dt);
    }
    passers = passers.filter((o) => !o.dead);
    moveNotes(dt);
}
function callPassers(dt) {
    heartWait -= dt;
    goldWait -= dt;
    if (heartWait <= 0 && heartLuck < (HEART_CHANCE[lives] ?? 0) && !passers.some((o) => o.kind === 'heart')) {
        const dir = Math.random() < 0.5 ? 1 : -1;
        passers.push({ kind: 'heart', x: dir > 0 ? -22 : W, y: HEART_Y, w: 22, h: 22, dir, t: 0, hurt: 0 });
        playSound(700, 0.35, 'triangle', 1000);
    }
    if (foes.length && goldWait <= 0 && GOLD_FLOOR - goldTop() >= GOLD_ROOM) {
        goldWait = Infinity;
        passers.push({
            kind: 'gold',
            dir: -1,
            x: W,
            y: (goldTop() + GOLD_FLOOR - 22) / 2,
            w: 22,
            h: 22,
            t: 0,
            hurt: 0,
        });
        playSound(1000, 0.4, 'square', 2000);
    }
}
function crossOver(o, dt) {
    o.x += o.dir * HEART_SPEED * dt;
    o.y = HEART_Y + Math.sin(o.t * 4) * 1.5;
    if (o.dir > 0 ? o.x < W : o.x > -o.w)
        return;
    o.dead = true;
    heartWait = HEART_RETURN;
}
/** It bobs halfway between the horde and the barricades; if the horde comes down, it comes down too */
function flutter(o, dt) {
    const floor = GOLD_FLOOR - o.h;
    const middle = (Math.min(goldTop(), floor) + floor) / 2;
    const goal = middle + Math.sin(o.t * 3) * Math.min(GOLD_BOB, floor - middle);
    o.x -= GOLD_SPEED * dt;
    o.y += clamp(goal - o.y, -60 * dt, 60 * dt);
    if (o.x <= -o.w)
        o.dead = true;
}
function moveNotes(dt) {
    for (const n of notes) {
        n.t -= dt;
        n.y -= 24 * dt;
    }
    notes = notes.filter((n) => n.t > 0);
}
function hitPasser(shot, o) {
    shot.dead = true;
    const { points, reward } = PASSERS[o.kind];
    good(shot, points);
    reward(o);
}
function payGold(o) {
    o.hurt = 0.1;
    notes.push({ x: o.x + 11, y: o.y, t: NOTE_TIME, text: `+${GOLD_POINTS * mult()}` });
    boom(o.x + 11, o.y + 11, '#ffd23f');
    playSound(1300, 0.12, 'square', 1900);
}
function freeHeart(o) {
    o.dead = true;
    heartLuck = 1; // enough for this wave
    gainHeart(o.x + 11, o.y);
}
/** One more heart, seen rising from that point */
function gainHeart(x, y) {
    lives = Math.min(MAX_LIVES, lives + 1);
    notes.push({ x, y, t: NOTE_TIME });
    boom(x, y + 11, '#ff5a64');
    playSound(500, 0.5, 'triangle', 1500);
}
/** The explosive arrow frees the heart; for the beetle it counts as one arrow on target */
function blastPassers(near) {
    for (const o of passers.filter((p) => !p.dead && near(p))) {
        const { points, reward } = PASSERS[o.kind];
        score += points * mult();
        reward(o);
    }
}
