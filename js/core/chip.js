"use strict";
// An 8-bit console voice (the NES chip): two square waves, a triangle and a noise. Volumes from 0 to 15,
// values that change only 60 times a second: that stepping is what gives the timbre
const CHIP_FPS = 60;
const CHIP_CLOCK = 1789773;
const NOISE_PERIODS = [4, 8, 16, 32, 64, 96, 128, 160, 202, 254, 380, 508, 762, 1016, 2034, 4068];
const CHIP_OVERSAMPLE = 4; // more computations per sample, fewer stray whistles
/** Runs steps to the end and gives what they return */
function lastStep(steps) {
    let step;
    do
        step = steps.next();
    while (!step.done);
    return step.value;
}
/**
 * score(frame) gives what plays in that sixtieth of a second:
 * squares [[frequency, volume, width]], triangle frequency, noise [period 0-15, volume].
 * It stops (yield) at every sixtieth of a second of sound: to prepare it while the game goes on.
 */
function* chipSteps(rate, frames, score) {
    const out = new Float32Array(Math.floor((rate * frames) / CHIP_FPS));
    const dt = 1 / (rate * CHIP_OVERSAMPLE);
    const phases = [0, 0];
    let slope = 0; // phase of the triangle
    let register = 1; // the noise is a 15-bit shift register
    let clock = 0;
    let frame = -1;
    let now = {};
    // like the console's output: no DC component and a touch less treble
    let before = 0;
    let centered = 0;
    let soft = 0;
    for (let i = 0; i < out.length; i++) {
        const current = Math.floor((i * CHIP_FPS) / rate);
        if (current !== frame) {
            if (frame >= 0)
                yield;
            now = score((frame = current));
        }
        const { squares = [], triangle = 0, noise } = now;
        let sum = 0;
        for (let k = 0; k < CHIP_OVERSAMPLE; k++) {
            squares.forEach(([frequency, volume, duty], j) => {
                if (!volume)
                    return;
                phases[j] = (phases[j] + frequency * dt) % 1;
                sum += (phases[j] < duty ? 1 : -1) * (volume / 15) * 0.5;
            });
            if (triangle) {
                slope = (slope + triangle * dt) % 1;
                sum += (Math.round(Math.abs(slope * 30 - 15)) / 7.5 - 1) * 0.55;
            }
            if (!noise?.[1])
                continue;
            for (clock += (CHIP_CLOCK / NOISE_PERIODS[noise[0]]) * dt; clock >= 1; clock--) {
                register = (register >> 1) | (((register ^ (register >> 1)) & 1) << 14);
            }
            sum += (register & 1 ? -1 : 1) * (noise[1] / 15) * 0.55;
        }
        const x = sum / CHIP_OVERSAMPLE;
        centered = 0.985 * (centered + x - before);
        before = x;
        soft += (centered - soft) * 0.75;
        out[i] = soft;
    }
    return out;
}
const chipVolume = (v) => clamp(Math.round(v), 0, 15);
const ROAR_FRAMES = 88;
/** Vessara's roar, chosen by Claudio: random pitches that sink, with ever lower noise */
function roarScore() {
    let seed = 5; // always the same roar
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return (frame) => {
        const loud = frame < 5 ? 8 + frame * 1.5 : frame < 50 ? 15 : 15 - (frame - 50) * 0.4;
        const pitch = 420 * 2 ** ((-0.36 * frame) / 12);
        return {
            squares: [
                [pitch * (0.75 + 0.5 * chance()), chipVolume(loud * 0.85), 0.25],
                [pitch * 1.41 * (0.8 + 0.4 * chance()), chipVolume(loud * 0.7), 0.125],
            ],
            triangle: pitch / 2,
            noise: [Math.min(14, 7 + Math.floor(frame / 14) + (frame % 2)), chipVolume(loud * 0.9)],
        };
    };
}
// Beats of the laugh, in frames: [start, length, Hz from, Hz to, jump between two notes, rasp, tremolo]
const LAUGH_HITS = [
    [0, 7, 440, 294, 1, 0, 0],
    [9, 7, 440, 288, 0.99, 0.12, 0.1],
    [18, 7, 428, 277, 0.98, 0.3, 0.2],
    [27, 7, 392, 247, 0.96, 0.5, 0.35],
    [38, 9, 349, 220, 0.95, 0.7, 0.5],
    [51, 36, 311, 87, 0.93, 0.9, 0.6],
];
const LAUGH_FRAMES = 87;
/** Grizzak's laugh, chosen by Claudio: it starts clean and gets dirtier at every beat, up to the raspy tail */
function laughScore(frame) {
    const hit = LAUGH_HITS.find(([start, length]) => frame >= start && frame < start + length);
    if (!hit)
        return {};
    const [start, length, from, to, trill, rasp, growl] = hit;
    const at = frame - start;
    if (at < 2)
        return { noise: [8, 7] }; // the breath, the "h"
    const k = at / (length - 1);
    const odd = at % 2;
    const wobble = length > 15 ? 1 + 0.04 * [0, 1, 0, -1][(at >> 1) % 4] : 1;
    const volume = chipVolume(15 * (k < 0.3 ? 1 : 1 - (k - 0.3) / 0.7) * (odd ? 1 - growl : 1));
    return {
        squares: [[from * (to / from) ** k * wobble * (odd ? trill : 1), volume, 0.25]],
        noise: [8, chipVolume(volume * rasp * 0.9)],
    };
}
// Dravok's laugh, in frames: [start, length, Hz from, Hz to]
const KNIGHT_LAUGH_HITS = [
    [0, 13, 124, 98],
    [17, 11, 156, 117],
    [31, 11, 147, 110],
    [45, 11, 139, 104],
    [59, 12, 124, 92],
    [74, 32, 110, 55],
];
const KNIGHT_LAUGH_FRAMES = 106;
/** Hoarse and closed in the helm: the triangle makes the low voice, the squares rasp it, the noise stays low and dark */
function knightLaughScore(frame) {
    const hit = KNIGHT_LAUGH_HITS.find(([start, length]) => frame >= start && frame < start + length);
    if (!hit)
        return {};
    const [start, length, from, to] = hit;
    const at = frame - start;
    if (at < 2)
        return { noise: [11, 5] }; // the "h", muffled
    const k = at / (length - 1);
    const pitch = from * (to / from) ** k;
    const odd = at % 2;
    const volume = 15 * (k < 0.35 ? 1 : 1 - (k - 0.35) / 0.65);
    return {
        squares: [
            [pitch * (odd ? 1.06 : 0.97), chipVolume(volume * (odd ? 0.45 : 0.8)), 0.5],
            [pitch * 1.5, chipVolume(volume * (odd ? 0.35 : 0.1)), 0.25], // the iron of the helm ringing
        ],
        triangle: volume > 2 ? pitch : 0,
        noise: [odd ? 12 : 13, chipVolume(volume * 0.5)],
    };
}
const TOLL_FRAMES = 66;
/** A toll: the strike on the bronze, then two out-of-tune notes slowly falling over a low hum */
function tollScore(frame) {
    const fade = 1 - frame / TOLL_FRAMES;
    const beat = frame % 8 < 4 ? 1 : 0.75; // the bronze wavers
    return {
        squares: [
            [233, chipVolume(12 * fade ** 1.5 * beat), 0.5],
            [233 * 2.4, chipVolume(9 * fade ** 3), 0.25],
        ],
        triangle: frame < TOLL_FRAMES - 6 ? 116.5 : 0,
        noise: [5, frame < 3 ? 9 - frame * 3 : 0],
    };
}
const GOLEM_ROAR_FRAMES = 80;
/** Gorm's roar: grinding stones, a very low note that rises and then collapses. */
function golemRoarScore() {
    let seed = 11;
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return (frame) => {
        const loud = frame < 8 ? 6 + frame : frame < 52 ? 14 : 14 - (frame - 52) * 0.5;
        const pitch = frame < 18 ? 62 + frame * 2 : 98 * 2 ** (-(frame - 18) / 48);
        const grind = frame % 6 < 3 ? 1 : 0.55; // the millstone: in jerks
        return {
            squares: [
                [pitch * (0.94 + 0.12 * chance()), chipVolume(loud * grind), 0.5],
                [pitch * 1.5 * (0.9 + 0.2 * chance()), chipVolume(loud * 0.6), 0.25],
            ],
            triangle: pitch / 2,
            noise: [11 + Math.floor(chance() * 3), chipVolume(loud * grind * 0.9)],
        };
    };
}
