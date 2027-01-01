"use strict";
// Lowers the canvas's sharpness by itself where the device cannot keep up: fewer pixels for each game unit, the same drawings.
//
// It looks at how much time really passes between one picture and the next, so it needs to know nothing about the device.
// If a cut does not help (a phone saving battery always runs at 30 pictures a second) it is undone.
const PACE_TRIAL = 60; // pictures that decide
const PACE_SLOW = 22; // milliseconds: below 45 pictures a second
const PACE_CRAWL = 36; // the game itself goes in slow motion: only then down to 1 pixel, where the writing gets coarse
const PACE_GAIN = 0.9; // a cut is worth it if it saves at least a tenth of the time
const PACE_REFUSALS = 3; // useless cuts after which it stops trying
const pace = { times: [], before: 0, wave: 0, refusals: 0, waiting: false };
function sharpen(to) {
    maxPixels = to;
    fit();
}
/** ms: since the last picture, during play */
function watchPace(ms, wave) {
    if (wave !== pace.wave)
        Object.assign(pace, { times: [], before: 0, wave, waiting: false });
    if (pace.waiting || pace.refusals >= PACE_REFUSALS || pace.times.push(ms) < PACE_TRIAL)
        return;
    const usual = pace.times.sort((a, b) => a - b)[PACE_TRIAL / 2];
    pace.times = [];
    if (pace.before && usual > pace.before * PACE_GAIN) {
        pace.refusals++;
        pace.waiting = true; // until the next wave
        return sharpen(pixels + 1);
    }
    pace.before = 0;
    if (pixels > 1 && usual > (pixels > 2 ? PACE_SLOW : PACE_CRAWL)) {
        pace.before = usual;
        sharpen(pixels - 1);
    }
}
