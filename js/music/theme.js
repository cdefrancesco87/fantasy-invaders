"use strict";
// The theme of the title screen: more voices than the game pieces, with the echo heard on the Super Nintendo.
// Notation of songs.js: note+octave, ":n" = length in eighths, R = rest, | = bar line; one chord per bar.
// drums: one letter per sixteenth (k kick, s snare, r soft snare, h hi-hat, c crash)
const PITCHES = {
    C: 0,
    'C#': 1,
    D: 2,
    'D#': 3,
    E: 4,
    F: 5,
    'F#': 6,
    G: 7,
    'G#': 8,
    A: 9,
    'A#': 10,
    B: 11,
};
/** Reads a score: { bar, e, loop, parts: [{ ch, mel, lead, arp, bass, drums, pad, alto }] } → bars ready to play */
function readTheme({ bar, e, loop = 0, parts, }) {
    const bars = [];
    let loopBar = 0;
    parts.forEach((part, index) => {
        if (index === loop)
            loopBar = bars.length;
        const lines = part.mel.split('|');
        part.ch.split(' ').forEach((name, i) => {
            const [, root, minor] = /^([A-G]#?)(m?)$/.exec(name) ?? [];
            let pos = 0;
            const notes = lines[i]
                .trim()
                .split(/\s+/)
                .map((token) => {
                const [pitch, len = 1] = token.split(':');
                const [, key, octave] = /^([A-G]#?)(\d)$/.exec(pitch) || [];
                const read = { n: key ? PITCHES[key] + (Number(octave) - 5) * 12 : null, len: +len, pos };
                pos += read.len;
                return read;
            });
            const drums = [].concat(part.drums || '');
            bars.push({
                ...part,
                notes,
                len: pos,
                root: PITCHES[root],
                tones: [0, minor ? 3 : 4, 7],
                drums: drums[i % drums.length],
            });
        });
    });
    return { bar, e, bars, loopBar, seconds: bars.length * bar * e };
}
/** The desk: all the voices go through here; the echo comes back darker and darker */
function themeDesk(ctx, out, e) {
    const bus = ctx.createGain();
    const echo = ctx.createDelay(1);
    const dark = ctx.createBiquadFilter();
    const back = ctx.createGain();
    bus.gain.value = 0.4;
    echo.delayTime.value = e * 1.5;
    dark.type = 'lowpass';
    dark.frequency.value = 2400;
    back.gain.value = 0.3;
    bus.connect(out);
    echo.connect(dark).connect(back).connect(echo);
    back.connect(bus);
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < data.length; i++)
        data[i] = ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const waves = {};
    const pulse = (duty) => (waves[duty] ??= ctx.createPeriodicWave(new Float32Array(32), Float32Array.from({ length: 32 }, (_, k) => k ? (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty) : 0)));
    return { ctx, bus, echo, noise, pulse };
}
/** wave: waveform or width of the square wave; attack: seconds to reach the volume; cut: treble cut */
const VOICES = {
    brass: [
        { wave: 'sawtooth', vol: 0.19, attack: 0.035, cut: 2600, vibrato: 9 },
        { wave: 0.5, vol: 0.07, attack: 0.03, shift: -12, detune: 5 },
    ],
    flute: [
        { wave: 'triangle', vol: 0.21, attack: 0.045, vibrato: 14 },
        { wave: 0.5, vol: 0.022, attack: 0.05, detune: 6 },
    ],
    pulse: [
        { wave: 0.25, vol: 0.12, attack: 0.008, vibrato: 12 },
        { wave: 0.25, vol: 0.05, attack: 0.008, detune: 9 },
    ],
    alto: [{ wave: 0.5, vol: 0.05, attack: 0.03, cut: 2200, detune: -6 }],
    pad: [{ wave: 'sawtooth', vol: 0.03, attack: 0.12, cut: 1100, detune: 7 }],
    harp: [{ wave: 'triangle', vol: 0.12, pluck: true }],
    chip: [{ wave: 0.125, vol: 0.05, pluck: true }],
    bass: [
        { wave: 'triangle', vol: 0.3, attack: 0.006 },
        { wave: 'sawtooth', vol: 0.05, attack: 0.006, cut: 500 },
    ],
};
function themeNote(desk, voice, n, t, d, vol = 1) {
    const { ctx } = desk;
    for (const { wave, vol: base, attack = 0.004, cut, shift = 0, detune = 0, vibrato, pluck } of VOICES[voice]) {
        const o = ctx.createOscillator();
        const a = ctx.createGain();
        const top = base * vol;
        if (typeof wave === 'number')
            o.setPeriodicWave(desk.pulse(wave));
        else
            o.type = wave;
        o.frequency.value = 523.25 * 2 ** ((n + shift) / 12);
        o.detune.value = detune;
        if (vibrato && d > 0.35) {
            // the vibrato comes in only on long notes, after a moment
            const lfo = ctx.createOscillator();
            const depth = ctx.createGain();
            lfo.frequency.value = 5.5;
            depth.gain.setValueAtTime(0, t + 0.18);
            depth.gain.linearRampToValueAtTime(vibrato, t + 0.45);
            lfo.connect(depth).connect(o.detune);
            lfo.start(t);
            lfo.stop(t + d + 0.05);
        }
        a.gain.setValueAtTime(0, t);
        a.gain.linearRampToValueAtTime(top, t + Math.min(attack, d / 3));
        if (pluck)
            a.gain.exponentialRampToValueAtTime(0.001, t + d);
        else {
            a.gain.linearRampToValueAtTime(top * 0.7, t + d * 0.85);
            a.gain.linearRampToValueAtTime(0, t + d + 0.04);
        }
        let last = o;
        if (cut) {
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = cut;
            o.connect(filter);
            last = filter;
        }
        last.connect(a).connect(desk.bus);
        if (voice !== 'bass')
            a.connect(desk.echo);
        o.start(t);
        o.stop(t + d + 0.05);
    }
}
// [filter, frequency, volume, length]
const DRUM_SOUNDS = {
    s: ['bandpass', 1700, 0.42, 0.15],
    r: ['bandpass', 1900, 0.17, 0.08],
    h: ['highpass', 7000, 0.07, 0.04],
    c: ['highpass', 3800, 0.2, 0.9],
};
function themeDrum(desk, kind, t) {
    const { ctx } = desk;
    const a = ctx.createGain();
    if (kind === 'k') {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.setValueAtTime(165, t);
        o.frequency.exponentialRampToValueAtTime(46, t + 0.12);
        a.gain.setValueAtTime(0.6, t);
        a.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
        o.connect(a).connect(desk.bus);
        o.start(t);
        o.stop(t + 0.18);
        return;
    }
    const [type, frequency, vol, d] = DRUM_SOUNDS[kind];
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    s.buffer = desk.noise;
    f.type = type;
    f.frequency.value = frequency;
    a.gain.setValueAtTime(vol, t);
    a.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(f).connect(a).connect(desk.bus);
    s.start(t);
    s.stop(t + d);
}
// Basses: [eighth, length, interval from the root]
const BASS_LINES = {
    long: () => [[0, 0.95, 0]],
    march: () => [
        [0, 1.6, 0],
        [2, 0.8, 0],
        [3, 0.8, 0],
        [4, 1.6, 7],
        [6, 1.6, 0],
    ],
    gallop: () => [0, 2, 4, 6].flatMap((b) => [
        [b, 0.8, 0],
        [b + 1, 0.42, 0],
        [b + 1.5, 0.42, 0],
    ]),
    lilt: () => [
        [0, 2.6, 0],
        [3, 1.6, 7],
        [5, 0.8, 0],
    ],
};
/** Prepares a whole bar starting from the instant t */
function playThemeBar(desk, theme, index, t) {
    const { bar, e } = theme;
    const B = theme.bars[index];
    const under = (n) => {
        // the chord note just below the melody, at least a third away
        for (let k = n - 3; k > n - 12; k--)
            if (B.tones.includes((((k - B.root) % 12) + 12) % 12))
                return k;
        return n - 12;
    };
    for (const { n, len, pos } of B.notes) {
        if (n === null)
            continue;
        themeNote(desk, B.lead, n, t + pos * e, len * e * 0.94);
        if (B.alto && len >= 2)
            themeNote(desk, 'alto', under(n), t + pos * e, len * e * 0.94);
    }
    const low = B.root - (B.root > 7 ? 36 : 24);
    if (B.bass) {
        for (const [at, len, up] of BASS_LINES[B.bass]()) {
            themeNote(desk, 'bass', low + (B.root > 4 && B.root <= 7 && up ? up - 12 : up), t + at * e, (B.bass === 'long' ? bar : 1) * len * e);
        }
    }
    if (B.pad)
        for (const q of B.tones)
            themeNote(desk, 'pad', B.root + q - (B.root + q > 7 ? 24 : 12), t, bar * e);
    if (B.arp) {
        const [voice, step, order] = B.arp;
        const scale = [...B.tones, ...B.tones.map((q) => q + 12), 24];
        const base = B.root - (B.root > 7 ? 24 : 12);
        for (let i = 0; i * step < bar; i++)
            themeNote(desk, voice, base + scale[+order[i % order.length]], t + i * step * e, step * e * 2.2);
    }
    [...B.drums].forEach((kind, i) => kind !== '.' && themeDrum(desk, kind, t + (i * e) / 2));
}
// ----- The piece: "The ranger's march", chosen by Claudio on 2026-12-26. It takes up the motif of march -----
const MARCH_DRUMS = 'k..rs..rk.k.s.rr';
const FILL_DRUMS = 'k..rs..rs.rrssss';
const ROLL_DRUMS = 'r.rrr.rrr.rrssss';
const TITLE_THEME = readTheme({
    bar: 8,
    e: 0.225,
    loop: 1,
    parts: [
        {
            ch: 'Am F G E',
            mel: 'A4:3 E5 E5:4 | F5:3 E5 C5:4 | D5:3 G5 G5:4 | G#5:4 B5:4',
            lead: 'brass',
            alto: true,
            bass: 'long',
            pad: true,
            drums: ['c...r.rrr...r.rr', 'k...r.rrr...r.rr', 'k...r.rrr...r.rr', ROLL_DRUMS],
        },
        {
            ch: 'Am F C G Am F G Am',
            mel: 'A4:2 A4 C5 E5:3 D5 | C5:2 F5 E5 C5:4 | G5:3 F5 E5:2 C5:2 | D5:6 B4 C5 | A4:2 A4 C5 E5:3 G5 | A5:3 G5 F5:2 C5:2 | D5:2 E5 F5 G5:2 B5:2 | A5:8',
            lead: 'pulse',
            bass: 'march',
            arp: ['chip', 1, '02341432'],
            drums: [
                'c..rs..rk.k.s.rr',
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                FILL_DRUMS,
            ],
        },
        {
            ch: 'Am F C G Am F G Am',
            mel: 'A4:2 A4 C5 E5:3 D5 | C5:2 F5 E5 C5:4 | G5:3 F5 E5:2 C5:2 | D5:6 B4 C5 | A4:2 A4 C5 E5:3 G5 | A5:3 G5 F5:2 C5:2 | D5:2 E5 F5 G5:2 B5:2 | A5:8',
            lead: 'brass',
            alto: true,
            bass: 'march',
            pad: true,
            arp: ['chip', 1, '02341432'],
            drums: [
                'c..rs..rk.k.s.rr',
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                ROLL_DRUMS,
            ],
        },
        {
            ch: 'F G C Am F G Am E',
            mel: 'C6:4 A5:2 G5 A5 | B5:3 A5 G5:4 | G5:3 E5 C5:2 G5:2 | A5:6 G5 E5 | F5:3 G5 A5:2 C6:2 | B5:3 C6 D6:4 | E6:3 D6 C6:2 A5:2 | B5:4 G#5:4',
            lead: 'flute',
            alto: true,
            bass: 'long',
            pad: true,
            arp: ['harp', 1, '01234321'],
            drums: [
                'c.......h...h...',
                'k...h...h...h...',
                'k...h...h...h...',
                'k...h...h...h...',
                'k...r...k...r...',
                'k...r...k...r.r.',
                'k..rs..rk..rs..r',
                ROLL_DRUMS,
            ],
        },
        {
            ch: 'Am F C G F G A A',
            mel: 'A4:2 A4 C5 E5:3 D5 | C5:2 F5 E5 C5:4 | G5:3 F5 E5:2 C5:2 | D5:4 G5:2 B5:2 | C6:3 B5 A5:2 F5:2 | B5:3 C6 D6:2 B5:2 | C#6:8 | A5:2 E5 E5 A5:4',
            lead: 'brass',
            alto: true,
            bass: 'march',
            pad: true,
            arp: ['chip', 0.5, '0123456543210123'],
            drums: [
                'c..rs..rk.k.s.rr',
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                MARCH_DRUMS,
                FILL_DRUMS,
                'c..rs..rk.k.s.rr',
                ROLL_DRUMS,
            ],
        },
    ],
});
// ----- When it plays -----
const TITLE_AHEAD = 1; // seconds of music already prepared
const TITLE_VOLUME = 0.4; // a little more present than the game music, without jumps when the game starts
let titleOut = null;
let titleDesk = null;
let titleBar = 0;
let nextTitleBar = 0;
let titleWoken = false;
/** Fades in a moment; at the next return it starts again from the introduction */
function stopTitle() {
    if (!titleOut)
        return;
    const out = titleOut;
    titleOut = null;
    out.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1); // a title output means audio is on
    setTimeout(() => out.disconnect(), 700);
}
function scheduleTitle() {
    if (!audioCtx || muted || state !== 'title')
        return stopTitle();
    if (audioCtx.state !== 'running')
        return;
    const now = audioCtx.currentTime;
    if (!titleOut || !titleDesk) {
        titleOut = audioCtx.createGain();
        titleOut.gain.value = TITLE_VOLUME;
        titleOut.connect(audioCtx.destination);
        titleDesk = themeDesk(audioCtx, titleOut, TITLE_THEME.e);
        titleBar = 0;
        nextTitleBar = now + 0.1;
    }
    if (nextTitleBar < now)
        nextTitleBar = now + 0.05;
    while (nextTitleBar < now + TITLE_AHEAD) {
        playThemeBar(titleDesk, TITLE_THEME, titleBar, nextTitleBar);
        nextTitleBar += TITLE_THEME.bar * TITLE_THEME.e;
        if (++titleBar >= TITLE_THEME.bars.length)
            titleBar = TITLE_THEME.loopBar;
    }
}
setInterval(scheduleTitle, 50);
/** The browser keeps the page mute until it is touched: the theme cannot play yet */
const titleAsleep = () => !titleWoken && !muted && audioCtx?.state !== 'running';
/** The first touch only serves to turn the audio on, otherwise it would start the game and the theme would never be heard */
function wakeTitle() {
    const asleep = titleAsleep();
    titleWoken = true;
    return asleep;
}
