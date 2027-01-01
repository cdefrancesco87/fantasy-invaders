"use strict";
// A 16-bit console voice (the SNES): rich waves shaped by moving filters, brought down to 16 kHz and 8 bits, with the
// console's short echo. For what the chip voice cannot do: Nyxaroth's roar and fire (Claudio, 2026-12-26: the chip ones
// rejected; he asked for these, halfway between the variants he liked)
const BEAST_RATE = 32000;
/** Repeatable chance: always the same voice */
function beastChance(seed) {
    let value = seed;
    return () => (value = (value * 16807) % 2147483647) / 2147483647;
}
/** Value at t along points [time, value], in straight lines */
function alongPoints(t, points) {
    const next = points.findIndex(([at]) => at > t);
    if (next < 0)
        return points[points.length - 1][1];
    if (next === 0)
        return points[0][1];
    const [[from, a], [to, b]] = [points[next - 1], points[next]];
    return a + ((b - a) * (t - from)) / (to - from);
}
/** Points written as '0 0, .5 1': time and value */
const dotsOf = (list) => list.split(', ').map((dot) => dot.split(' ').map(Number));
/** A resonant filter whose frequency can move at every sample. Returns { low, band } */
function movingFilter() {
    const out = { low: 0, band: 0 };
    let [low, band] = [0, 0];
    return (x, hz, q) => {
        const slope = Math.tan((Math.PI * hz) / BEAST_RATE);
        const v = (band + slope * (x - low)) / (1 + slope * (slope + 1 / q));
        out.low = low + slope * v;
        out.band = v / q;
        band = 2 * v - band;
        low = 2 * out.low - low;
        return out;
    };
}
/** A throat: a rough buzz, beaten by the growl, through the three resonances of the mouth */
function beastThroat(seed) {
    const chance = beastChance(seed);
    const mouths = [movingFilter(), movingFilter(), movingFilter()];
    const breath = movingFilter();
    let [phase, second, beat, jitter] = [0, 0, 0, 0];
    return ({ hz, mouth, rasp = 0.4, growl, depth, air, bend = 1.498 }) => {
        jitter += ((chance() * 2 - 1) * 6 - jitter) * 0.004;
        phase = (phase + (hz * (1 + jitter * rasp)) / BEAST_RATE) % 1;
        second = (second + (hz * bend * (1 - jitter * rasp)) / BEAST_RATE) % 1;
        beat = (beat + (growl * (1 + jitter * 1.5)) / BEAST_RATE) % 1;
        const swing = 1 - depth * (0.5 - 0.5 * Math.cos(Math.PI * 2 * beat)) ** 0.7;
        const noise = chance() * 2 - 1;
        const buzz = ((1 - phase) ** 3 * 2 - 0.5 + ((1 - second) ** 2 - 0.33) * 0.6) * swing;
        const source = buzz + noise * air * (0.4 + 0.6 * swing);
        const said = mouths[0](source, mouth[0], 5).band * 2.4 +
            mouths[1](source, mouth[1], 6).band * 1.7 +
            mouths[2](source, mouth[2], 5).band * 0.9;
        return said + buzz * 0.35 + breath(noise, mouth[1] * 1.6, 1.2).band * air * 0.8;
    };
}
/** Renders a voice, stopping (yield) every few samples to do it while the game goes on. voice(t) gives a sample */
function* beastSteps(seconds, voice, echo) {
    const out = new Float32Array(Math.floor((seconds + 0.4) * BEAST_RATE)); // the tail is all echo
    const gap = Math.floor(0.125 * BEAST_RATE);
    let dull = 0;
    for (let i = 0; i < out.length; i++) {
        if (i % 400 === 399)
            yield;
        dull += ((i >= gap ? out[i - gap] : 0) - dull) * 0.35;
        const t = i / BEAST_RATE;
        out[i] = (t < seconds ? Math.tanh(voice(t) * 1.6) : 0) + dull * echo;
    }
    let smooth = 0;
    let peak = 0;
    for (let i = 0; i < out.length; i++) {
        smooth += (Math.round(out[i & ~1] * 127) / 127 - smooth) * 0.7;
        out[i] = smooth * Math.min(1, (out.length - i) / 3000);
        peak = Math.max(peak, Math.abs(out[i]));
    }
    return out.map((x) => x / peak);
}
const DRAGON_ROAR_TIME = 1.95;
/** An iron cry that climbs, then breaks and falls into a growl from the chest */
function dragonRoarSteps() {
    const [shriek, growl] = [beastThroat(5), beastThroat(31)];
    const iron = [movingFilter(), movingFilter(), movingFilter()];
    const pitch = dotsOf('0 170, .295 347.5, .625 335, 1.1 145, 1.95 67.5');
    const cry = dotsOf('0 0, .075 .9, .65 .95, 1.15 .425, 1.85 0');
    const chest = dotsOf('0 0, .35 .4, .85 1, 1.3 .9, 1.95 0');
    const highest = alongPoints(0.75, pitch);
    let [a, b] = [0, 0];
    const voice = (t) => {
        const hz = alongPoints(t, pitch);
        a = (a + hz / BEAST_RATE) % 1;
        b = (b + (hz * 1.414) / BEAST_RATE) % 1;
        const ring = Math.sin(Math.PI * 2 * a + 3.2 * Math.sin(Math.PI * 2 * b)) * 0.5;
        const metal = [2.7, 5.1, 7.9].reduce((sum, times, i) => sum + iron[i](ring, hz * times, 6).band, 0);
        const up = hz / highest;
        const high = shriek({
            hz,
            mouth: [520 + 330 * up, 1150 + 750 * up, 3000],
            growl: 40,
            depth: 0.5,
            air: 0.25,
            bend: 1.16,
            rasp: 0.6,
        });
        const low = growl({ hz: hz * 0.25 + 38, mouth: [420, 900, 2000], growl: 30, depth: 0.7, air: 0.38 });
        return alongPoints(t, cry) * (0.675 * metal + 0.675 * high) + 0.95 * alongPoints(t, chest) * low;
    };
    return beastSteps(DRAGON_ROAR_TIME, voice, 0.35);
}
const DRAGON_BLAZE_TIME = 2.1;
const DRAGON_PUFF_TIME = 0.4;
/** A tense jet of fire that flickers, with the dragon's throat under it. seconds: how long it lasts */
function dragonFireSteps(seconds) {
    const chance = beastChance(8);
    const throat = beastThroat(13);
    const [jet, belly, flicker, body] = [movingFilter(), movingFilter(), movingFilter(), movingFilter()];
    const last = DRAGON_BLAZE_TIME;
    const level = dotsOf('0 0, .08 1, 1.5 .93, 2.1 0');
    const bright = dotsOf('0 1850, .25 1700, 2.1 700');
    const wide = dotsOf('0 500, .2 1600, 2.1 420');
    const pitch = dotsOf('0 60, .3 90, 2.1 48');
    const voice = (time) => {
        // a short burst goes through the same curves, faster
        const t = (time * last) / seconds;
        const noise = chance() * 2 - 1;
        const shake = clamp(0.76 + 3.36 * flicker(chance() * 2 - 1, 19, 1).low, 0.35, 1.3);
        const tense = jet(noise, alongPoints(t, bright), 0.8).band * 1.1 + belly(noise, 310, 1.2).band * 1.5;
        const full = body(noise, alongPoints(t, wide), 0.9).low * 0.9;
        const under = throat({
            hz: alongPoints(t, pitch),
            mouth: [430, 980, 2200],
            growl: 27,
            depth: 0.7,
            air: 0.2,
        });
        return alongPoints(t, level) * (shake * (0.725 * tense + 0.55 * full) + 0.4 * under);
    };
    return beastSteps(seconds, voice, 0.2);
}
