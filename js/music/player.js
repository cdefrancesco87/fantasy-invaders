"use strict";
// Synthesiser: melody, bass, chords and bells
let muted = load('fantasyMuted') === 1;
let nextNoteTime = 0;
let noteIndex = 0;
let songKey = '';
let playlist = [];
let songIndex = 0;
let fanOut = null;
let noise = null;
/** The audio engine: whoever calls these has already checked that it is on */
const engine = () => audioCtx;
function note(semi, t, d, type, vol, out = engine().destination) {
    const audioCtx = engine();
    const o = audioCtx.createOscillator();
    const a = audioCtx.createGain();
    o.type = type;
    o.frequency.value = 523.25 * 2 ** (semi / 12);
    a.gain.setValueAtTime(vol, t);
    a.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(a).connect(out);
    o.start(t);
    o.stop(t + d);
}
// Drum: a low puff of noise
function bell(t, vol, out = engine().destination) {
    const audioCtx = engine();
    if (!noise) {
        noise = audioCtx.createBuffer(1, (audioCtx.sampleRate * 0.06) | 0, audioCtx.sampleRate);
        const d = noise.getChannelData(0);
        for (let i = 0; i < d.length; i++)
            d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    }
    const s = audioCtx.createBufferSource();
    const f = audioCtx.createBiquadFilter();
    const a = audioCtx.createGain();
    s.buffer = noise;
    f.type = 'lowpass';
    f.frequency.value = 900;
    a.gain.value = vol;
    s.connect(f).connect(a).connect(out);
    s.start(t);
}
// A note of the melody with its accompaniment: bass, chords, bells
function playNote(S, i, t, e, style, out) {
    if (S.circus)
        return playCircus(S, i, t, e, out);
    const N = S.notes[i];
    if (N.n !== null) {
        const d = N.len * e * 0.92;
        if (style === 'dark') {
            note(N.n - 12, t, d, 'sawtooth', 0.03, out);
            note(N.n, t, d, 'square', 0.01, out);
        }
        else if (style === 'brass') {
            note(N.n, t, d * 1.1, 'sawtooth', 0.03, out);
            note(N.n - 12, t, d * 1.1, 'square', 0.022, out);
        }
        else
            note(N.n, t, d, 'square', 0.024, out);
    }
    for (let k = Math.ceil(N.pos); k < N.pos + N.len; k++) {
        const b = k % S.bar;
        const parts = S.ch[(k / S.bar) | 0];
        const c = parts[((b * parts.length) / S.bar) | 0];
        const at = t + (k - N.pos) * e;
        const chg = parts.length > 1;
        if (b === 0 || (S.bar === 8 && b === 4)) {
            note(c.r - 24 + (b && !chg ? (c.r > 4 ? -5 : 7) : 0), at, e * 1.9, 'triangle', 0.07, out);
        }
        else if (b % 2 === 0) {
            for (const q of [c.min ? 3 : 4, 7]) {
                note(c.r + q - 12 - (c.r > 6 ? 12 : 0), at, e * 0.9, 'square', 0.009, out);
            }
        }
        bell(at, k % 2 ? 0.012 : 0.035, out);
    }
}
function songList() {
    if (boss)
        return [`b${wave}`, [bossCard().song]];
    const i = plainWaves() % WAVE_SONGS.length;
    return [`w${wave}`, [...WAVE_SONGS.slice(i), ...WAVE_SONGS.slice(0, i)]];
}
// The notes are prepared well in advance: if the phone freezes for a moment, the music does not stop
const MUSIC_AHEAD = 1; // seconds
let musicOut = null; // all the piece's notes go through here: unplugging it silences what is already prepared too
let planned = []; // notes already prepared: { at, song, note }
/** Silences the piece; it will resume from the first note not yet played */
function stopMusic() {
    if (!musicOut)
        return;
    musicOut.disconnect();
    closeDesk(musicOut);
    musicOut = null;
    const next = planned.find(({ at }) => at >= engine().currentTime);
    if (next)
        [songIndex, noteIndex] = [next.song, next.note];
    planned = [];
    nextNoteTime = 0;
}
function scheduleMusic() {
    if (!audioCtx || muted || state !== 'play' || bossSilent())
        return stopMusic();
    const [key, l] = songList();
    if (key !== songKey) {
        stopMusic();
        songKey = key;
        playlist = l;
        songIndex = noteIndex = 0;
    }
    if (!musicOut) {
        musicOut = audioCtx.createGain();
        musicOut.connect(audioCtx.destination);
    }
    const now = audioCtx.currentTime;
    if (nextNoteTime < now)
        nextNoteTime = now + 0.05;
    planned = planned.filter(({ at }) => at >= now);
    while (nextNoteTime < now + MUSIC_AHEAD) {
        const S = SONGS[playlist[songIndex]];
        const e = tempo() * S.sp;
        playNote(S, noteIndex, nextNoteTime, e, boss ? 'dark' : '', musicOut);
        planned.push({ at: nextNoteTime, song: songIndex, note: noteIndex });
        nextNoteTime += S.notes[noteIndex].len * e;
        if (++noteIndex >= S.notes.length) {
            noteIndex = 0;
            songIndex = (songIndex + 1) % playlist.length;
        }
    }
}
setInterval(scheduleMusic, 50);
function stopFanfare() {
    if (fanOut) {
        fanOut.disconnect();
        fanOut = null;
    }
}
function fanfare(name, e) {
    stopFanfare();
    if (!audioCtx || muted)
        return;
    const out = audioCtx.createGain();
    fanOut = out;
    out.connect(audioCtx.destination);
    const S = SONGS[name];
    const t = audioCtx.currentTime + 0.25;
    S.notes.forEach((N, i) => playNote(S, i, t + N.pos * e, e, 'brass', out));
}
function toggleMusic() {
    muted = !muted;
    save('fantasyMuted', muted ? 1 : 0);
    if (muted)
        stopFanfare();
}
// Length of an eighth: the music follows the game
function tempo() {
    return boss
        ? (0.125 - boss.tier * 0.006) * (0.8 + (0.2 * Math.max(0, boss.hp)) / boss.max)
        : 0.16 * Math.max(0.5, foeStep() / STEP_BASE);
}
