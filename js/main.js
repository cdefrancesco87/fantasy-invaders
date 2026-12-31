// Start-up and main loop

function press(key) {
  audio();
  if (state === 'title') return wakeTitle() ? undefined : titleKey(key);
  if (key === 'b') return fireBomb();
  start(key);
}

function toTitle() {
  saveBest();
  stopFanfare();
  releaseKeys();
  songKey = '';
  fade = 0;
  wait = 0;
  state = 'title';
  refreshTitle();
}

/** Pauses if the game is going on by itself: window lost or screen off */
function interrupt() {
  releaseKeys();
  if (state === 'play' || (state === 'clear' && leaving > 0)) pauseGame();
}

/** Buttons visible only where they are needed */
function syncButtons() {
  const home = state === 'title';
  document.getElementById('pad').className = home ? 'title' : 'game';
  for (const id of ['btn-menu', 'btn-pause']) document.getElementById(id).hidden = home;
  document.getElementById('btn-language').hidden = !home;
}

// To try a boss without replaying everything: index.html?wave=6
firstWave = clamp(
  Number(new URLSearchParams(location.search).get('wave')) | 0,
  1,
  BOSSES.length * BOSS_EVERY,
);

let lastFrame = performance.now();
let warmedWave = 0;
let warmedScene = 0;
let scenesFor = 0; // wave for which the backdrops are kept in memory; 0: title screen

/** During the waves the drawings of the boss about to arrive are prepared */
function prepareBoss(wave) {
  warmedWave = wave;
  const tier = Math.ceil(wave / BOSS_EVERY) - 1;
  if (BOSSES[tier]) warm(bossJobs(tier));
}

/** The next wave's backdrop, or the final feast, is drawn during the summary, or after a defeat: when there is nothing to dodge */
function prepareScene(next) {
  warmedScene = next;
  if (warmedScene <= BOSSES.length * BOSS_EVERY) warmScene(SCENES[warmedScene - 1]);
  else warm(Feast.jobs());
}

/** On the title screen the first wave and the one to resume are already prepared */
function prepareStart() {
  warmScene(SCENES[0]);
  if (!titleSave.data) return;
  const { wave } = titleSave.data;
  warmScene(SCENES[wave - 1]);
  prepareBoss(wave);
}

let shownState = null;

function loop(now) {
  requestAnimationFrame(loop); // first of all: an error below costs one frame, not the game
  if (state === 'play' && !SMALL) watchPace(now - lastFrame, wave); // the console chooses by itself: handheld/app/main.js
  const dt = Math.min(0.033, (now - lastFrame) / 1000);
  lastFrame = now;
  const place = state === 'title' ? 0 : wave;
  if (place !== scenesFor) {
    keepScenes((scenesFor = place));
    Feast.release();
    if (place) Camp.release();
  }
  const full = SMALL && state === 'won'; // there the feast wants the height of the camp
  if (tall !== (state === 'title' || full)) {
    tall = !tall;
    fit();
    startFrame();
  }
  if ((state === 'title') !== shownState) {
    shownState = state === 'title';
    syncButtons();
    fit();
    if (shownState) prepareStart();
  }
  if (state === 'play' && wave !== warmedWave) prepareBoss(wave);
  const next = state === 'clear' ? wave + 1 : state === 'over' && restart ? restart.wave : 0;
  if (next && next !== warmedScene) prepareScene(next);
  warmedScene = next;
  startFrame();
  update(dt);
  draw();
  drawWindow();
}

applyLanguage();
refreshTitle();
audio(); // where the browser allows it the theme starts at once
requestAnimationFrame(loop);
