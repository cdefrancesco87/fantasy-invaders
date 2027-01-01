"use strict";
// Mimeth's band: slightly out-of-tune reeds, oom-pah and drums. Everything goes through a tape that wobbles and barely saturates
const TAPE_SWAY = [
    [0.55, 13],
    [3.1, 4],
]; // [turns per second, cents of a semitone]
const CIRCUS_VOLUME = 0.09; // on a par with the other pieces
const SAG_DEPTH = 700; // how far the piece sags when the strings are cut, in cents
const desks = new Map(); // output of the piece -> tape its notes go through
function circusDesk(out) {
    const made = desks.get(out);
    if (made)
        return made;
    const ctx = out.context;
    const input = ctx.createGain();
    const warmth = ctx.createWaveShaper();
    const muffle = ctx.createBiquadFilter();
    const level = ctx.createGain();
    warmth.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(((i - 512) / 512) * 2.2) / Math.tanh(2.2));
    warmth.oversample = '4x';
    muffle.type = 'lowpass';
    muffle.frequency.value = 5200;
    level.gain.value = CIRCUS_VOLUME;
    input.connect(warmth).connect(muffle).connect(level).connect(out);
    // what moves the pitch of all the voices: the tape that wobbles and the one that sags
    const sag = ctx.createConstantSource();
    sag.offset.value = 0;
    const pitch = ctx.createGain();
    sag.connect(pitch);
    const motors = [sag];
    for (const [turns, cents] of TAPE_SWAY) {
        const sway = ctx.createOscillator();
        const depth = ctx.createGain();
        sway.frequency.value = turns;
        depth.gain.value = cents;
        sway.connect(depth).connect(pitch);
        motors.push(sway);
    }
    for (const motor of motors)
        motor.start();
    // narrow square wave, like a reed
    const harmonics = Float32Array.from({ length: 32 }, (_, k) => k ? (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25) : 0);
    const reed = ctx.createPeriodicWave(new Float32Array(32), harmonics);
    const hiss = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++)
        data[i] = Math.random() * 2 - 1;
    const desk = { ctx, input, pitch, sag, motors, reed, hiss };
    desks.set(out, desk);
    return desk;
}
function closeDesk(out) {
    desks.get(out)?.motors.forEach((motor) => motor.stop());
    desks.delete(out);
}
/** The tape sags and comes back up in these seconds: the strings have been cut */
function sagMusic(seconds) {
    const desk = musicOut && desks.get(musicOut);
    if (!desk)
        return;
    const t = desk.ctx.currentTime;
    const { offset } = desk.sag;
    offset.cancelScheduledValues(t);
    offset.setValueAtTime(0, t);
    offset.linearRampToValueAtTime(-SAG_DEPTH, t + seconds * 0.45);
    offset.setValueAtTime(-SAG_DEPTH, t + seconds * 0.8);
    offset.linearRampToValueAtTime(0, t + seconds);
}
/** held: held note, otherwise plucked. slip: how far it slides down at the end, like a spring winding down */
function circusTone(desk, semi, t, d, wave, vol, { held = false, detune = 0, slip = 0 } = {}) {
    const o = desk.ctx.createOscillator();
    const a = desk.ctx.createGain();
    if (wave === 'reed')
        o.setPeriodicWave(desk.reed);
    else
        o.type = wave;
    o.frequency.value = 523.25 * 2 ** (semi / 12);
    o.detune.setValueAtTime(detune, t);
    if (slip) {
        o.detune.setValueAtTime(detune, t + d * 0.65);
        o.detune.linearRampToValueAtTime(detune - slip, t + d);
    }
    desk.pitch.connect(o.detune);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.linearRampToValueAtTime(vol, t + 0.008);
    if (held) {
        a.gain.linearRampToValueAtTime(vol * 0.7, t + d * 0.75);
        a.gain.linearRampToValueAtTime(0.0001, t + d);
    }
    else
        a.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(a).connect(desk.input);
    o.onended = () => desk.pitch.disconnect(o.detune);
    o.start(t);
    o.stop(t + d + 0.01);
}
function circusKick(desk, t) {
    const o = desk.ctx.createOscillator();
    const a = desk.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(170, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.11);
    a.gain.setValueAtTime(0.5, t);
    a.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(a).connect(desk.input);
    o.start(t);
    o.stop(t + 0.16);
}
const RATTLE = { type: 'bandpass', at: 1800, d: 0.12 }; // snare
const TICK = { type: 'highpass', at: 6000, d: 0.035 }; // small cymbal
function circusBrush(desk, t, { type, at, d }, vol) {
    const s = desk.ctx.createBufferSource();
    const f = desk.ctx.createBiquadFilter();
    const a = desk.ctx.createGain();
    s.buffer = desk.hiss;
    f.type = type;
    f.frequency.value = at;
    a.gain.setValueAtTime(vol, t);
    a.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(f).connect(a).connect(desk.input);
    s.start(t);
    s.stop(t + d);
}
/** Brings a note below that pitch, in octave jumps */
const under = (semi, top) => semi - 12 * Math.max(0, Math.ceil((semi - top) / 12));
/** A note of the melody with its band part. The drums get denser when the boss loses health */
function playCircus(S, i, t, e, out) {
    const desk = circusDesk(out);
    const { n, len, pos } = S.notes[i];
    if (n !== null) {
        const d = len * e * 0.95;
        const slip = len >= 4 ? 45 : 0;
        circusTone(desk, n, t, d, 'reed', 0.12, { held: true, detune: -6, slip });
        circusTone(desk, n - 12, t, d, 'square', 0.06, { held: true, detune: 6, slip });
    }
    const left = boss ? life() : 1;
    for (let k = pos; k < pos + len; k++) {
        const at = t + (k - pos) * e;
        const b = k % S.bar;
        const [{ r, min, seven }] = S.ch[Math.floor(k / S.bar)];
        const root = under(r - 12, -15);
        if (b % 4 === 0) {
            const fifth = root >= -24 ? root - 5 : root + 7;
            circusTone(desk, b ? fifth : root, at, 1.8 * e, 'triangle', 0.3);
            circusKick(desk, at);
        }
        else if (b % 4 === 2) {
            for (const step of [0, min ? 3 : 4, seven ? 10 : 7])
                circusTone(desk, under(r + step, -2), at, e, 'reed', 0.05);
            circusBrush(desk, at, RATTLE, 0.21);
        }
        if (left <= 0.5 ? b % 2 : b === 7)
            circusBrush(desk, at, left <= 0.25 ? RATTLE : TICK, left <= 0.25 ? 0.075 : 0.09);
    }
}
