"use strict";
// Fantasy Invaders: game state, waves, walls and lives
const HERO_Y = 352; // height of the ranger
const FOES_Y = 59; // the first row: above it stays the fairy's corridor (passers.js)
const START_LIVES = 3;
const MAX_LIVES = 5;
let best = load('fantasyBest');
let beaten = false; // in this game the record has been beaten
let state = 'title';
let resumeState = 'play'; // where the game goes back to after the pause
let wait = 0; // minimum wait before starting again
let firstWave = 1; // higher only for test runs: see main.js
// Game
let score;
let lives;
let wave;
let heroX;
let heroFacing = 1; // 1 right, -1 left
let walkTimer = 0; // greater than zero while walking
let walked = 0; // distance covered: it marks the steps
let reloadTimer;
let hurtTimer; // invulnerability after a hit
let bannerTimer;
// On the field
let foes;
// There is a boss only in its wave. Its own code always runs with it on the field, so here its type leaves null out;
// whoever may run without it asks first: if (boss)
let boss;
const NO_BOSS = null;
let shots;
let fireballs;
let walls;
let particles;
// March of the horde
let direction;
let stepTimer;
let walkFrame;
/** from: the data of a save, to resume from the start of that wave */
function newGame(from = null) {
    stopFanfare(); // the victory one may still be under way
    score = from?.score ?? 0;
    beaten = false;
    lives = from?.lives ?? START_LIVES;
    wave = (from?.wave ?? firstWave) - 1;
    heroX = 144;
    lastHeroX = heroX;
    heroFacing = 1;
    walkTimer = 0;
    walked = 0;
    walls = [];
    drops = [];
    songKey = '';
    power = 0;
    bonus = [];
    combo = from?.combo ?? 0;
    shield = 0;
    charge = from?.charge ?? 0;
    flash = 0;
    dropWait = { triple: 0, shield: 0, walls: 0 };
    unsaved = false;
    bossScore = from?.bossScore ?? 0;
    restart = null;
    nextWave();
    state = 'play';
}
/** Resumes from the pause or, only with the action key, starts again and confirms the next wave */
function start(key) {
    if ((state === 'over' || state === 'won') && key === 'f' && wait <= 0)
        newGame(restart);
    else if (state === 'pause')
        state = resumeState;
    else if (state === 'clear' && key === 'f')
        confirmNextWave();
}
function pauseGame() {
    if (state === 'pause') {
        state = resumeState;
    }
    else if (state === 'play' || state === 'clear') {
        resumeState = state;
        state = 'pause';
        stopFanfare();
    }
}
/** Saves the record even if the game is not over; test runs from an advanced wave do not count */
function saveBest() {
    if (firstWave > 1 || !(score > best))
        return;
    best = score;
    beaten = true;
    save('fantasyBest', best);
}
function nextWave() {
    wave++;
    descents = 0;
    fireTimer = 1.6;
    fallen = null;
    bonus = [];
    bomb = null;
    shots = [];
    fireballs = [];
    particles = [];
    reloadTimer = -1; // negative: no shot just fired
    direction = 1;
    stepTimer = 0;
    walkFrame = 0;
    hurtTimer = 0;
    bannerTimer = 1.6;
    dodgeNote = 0;
    foes = [];
    boss = NO_BOSS;
    imps = [];
    if (isBossWave()) {
        enterBoss();
    }
    else {
        waveRows(wave).forEach((kind, r) => {
            for (let c = 0; c < 8; c++)
                foes.push({ x: 20 + c * 32, y: FOES_Y + r * 28, w: 22, h: 22, r, c, kind });
        });
    }
    strays = [];
    for (const { reset } of HORDES)
        reset(); // all of them: the copies of Mimeth's zone use the others' moves
    buildWalls();
    resetPassers();
}
function boom(x, y, col) {
    for (let i = 0; i < 14; i++) {
        particles.push({ x, y, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120, t: 0.5, col });
    }
}
function hurt() {
    combo = 0;
    lives--;
    hurtTimer = 2;
    fireballs = [];
    horde().drop();
    boom(heroX + 16, HERO_Y + 12, '#d8202c');
    playSound(180, 0.35, 'sawtooth', 60);
    if (lives <= 0)
        over();
}
function over() {
    state = 'over';
    wait = 1;
    saveBest();
    fallBack();
    playSound(300, 0.8, 'sawtooth', 50);
}
/** Nyxaroth defeated, the kingdom is safe: the feast goes on until you start again (js/art/scenes/feast.js) */
function win() {
    state = 'won';
    wait = 1;
    fade = FADE;
    drops = [];
    saveBest();
    fanfare('fanBoss', 0.125);
}
