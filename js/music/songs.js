"use strict";
// Scores: public-domain pieces and original themes
// Notes: name+octave, ":n" = length in eighths (1 if missing), R = rest, | = bar line. Chords: one per bar, "C/G" = half and half.
const KING_A = 'A4 B4 C5 D5 E5 C5 E5:2 | D#5 B4 D#5:2 D5 A#4 D5:2 | A4 B4 C5 D5 E5 C5 E5 A5 | G5 E5 C5 E5 G5:4';
const KING_B = 'E5 F#5 G#5 A5 B5 G#5 B5:2 | C6 G#5 C6:2 B5 G#5 B5:2 | E5 F#5 G#5 A5 B5 G#5 B5:2 | C6 G#5 C6:2 B5:4';
const DIES_A = 'C5:2 B4:2 C5:2 A4:2 | B4:2 G4:2 A4:4 | C5 C5 D5 C5 B4 A4 G4 B4 | C5:2 B4:2 A4:4';
const DIES_B = 'C5 C5 B4 B4 C5 C5 A4 A4 | B4 B4 G4 G4 A4:4 | C6 C6 D6 C6 B5 A5 G5 B5 | C6:2 B5:2 A5:4';
const GREEN_A = 'C5:2 D5 E5:1.5 F5:.5 E5 | D5:2 B4 G4:1.5 A4:.5 B4';
const GREEN_B = 'G5:3 G5:1.5 F5:.5 E5 | D5:2 B4 G4:1.5 A4:.5 B4';
const GREEN_C = 'C5:2 A4 A4:1.5 G#4:.5 A4 | B4:2 G#4 E4:2';
const GREEN_D = 'C5:1.5 B4:.5 A4 G#4:1.5 F#4:.5 G#4';
const SCORES = {
    // "Dies irae", 13th-century Gregorian chant
    dies: [8, 1.3, 'Am G/Am C/G E/Am Am G/Am C/G E/Am', `${DIES_A} | ${DIES_B}`],
    // "Greensleeves", 16th-century English ballad
    greensleeves: [
        6,
        1.2,
        'Am Am G Am E Am G E Am C G Am E C G E Am',
        `R:5 A4 | ${GREEN_A} | ${GREEN_C} A4 | ${GREEN_A} | ${GREEN_D} | A4:6 | ${GREEN_B} | ${GREEN_C} R | ${GREEN_B} | ${GREEN_D} | A4:6`,
    ],
    // "In the Hall of the Mountain King", Edvard Grieg, 1875
    king: [
        8,
        1.5,
        'Am Am Am C Am Am Am C E E E E E E E E Am Am Am C Am Am Am Am',
        `${KING_A} | ${KING_A} | ${KING_B} | ${KING_B} | ${KING_A} | ${KING_A.replace(/\| G5[^|]*$/, '| A5 E5 C5 E5 A4:4')}`,
    ],
    // Original themes: the march of the woods, the ruins and the battle
    march: [
        8,
        1.1,
        'Am Am G Am Am F G Am',
        'A4:2 A4 C5 E5:2 E5 D5 | C5:2 B4 C5 A4:4 | B4:2 B4 D5 G5:2 F5 D5 | E5:4 C5:2 A4:2 | A4:2 C5 E5 A5:2 G5 E5 | F5:2 E5 D5 C5:4 | D5:2 E5 D5 B4:2 G4:2 | A4:8',
    ],
    ruins: [
        8,
        1.25,
        'Em C Am B Em C D Em',
        'E5:3 G5 F#5:2 E5:2 | G5:4 E5:4 | A4:2 C5:2 E5:2 C5:2 | D#5:6 B4:2 | E5:3 F#5 G5:2 B5:2 | C6:4 G5:4 | A5:2 F#5:2 D5:2 F#5:2 | E5:8',
    ],
    // The march of the woods upside down: Kaelen's theme, provisional
    fallen: [
        8,
        1.45,
        'Am Am F G Am F Em Am',
        'A5:2 A5 E5 C5:2 C5 D5 | E5:2 D5 C5 A4:4 | A5:2 F5 E5 C5:2 D5 F5 | E5:2 D5 B4 G4:4 | A4 C5 E5 A5 G5:2 E5:2 | F5 E5 D5 C5 A4:4 | B4 C5 D5 E5 G5:2 F#5:2 | A5:2 E5:2 A4:4',
    ],
    // Heavy, stubborn march: Dravok's theme, provisional
    throne: [
        8,
        1.5,
        'Dm Dm C Dm Dm F Am Dm',
        'D5:2 D5 D5 F5:2 E5 D5 | A5:3 G5 F5:2 D5:2 | C5:2 C5 C5 E5:2 G5:2 | F5 E5 D5 C#5 D5:4 | D5 D5 A5 D5 D5 G5 D5 F5 | C6:3 A5 F5:2 A5:2 | E5:2 G5 E5 C#5:2 E5:2 | D5:6 A4:2',
    ],
    // Circus march in minor, with clown runs: Mimeth's theme, chosen by Claudio. Played by the band of circus.js
    clown: [
        8,
        1.85,
        'Dm Dm A7 Dm Dm Gm A7 Dm F C7 F A7 Gm Dm A7 Dm',
        'A4 A4 D5 D5 F5:2 E5 D5 | A5 G#5 A5 F5 D5:4 | G5 F#5 G5 E5 C#5:4 | F5 E5 D5 C#5 D5:4 | A4 A4 D5 D5 F5:2 E5 D5 | A#5 A5 A#5 G5 D5:4 | A5 G5 E5 C#5 E5 G5 E5 C#5 | D5:2 A4:2 D5:4 | C6:2 A5 C6 A5:2 F5:2 | A#5:2 G5 A#5 G5:2 E5:2 | A5 G#5 A5 C6 A5:4 | G5 F5 E5 D5 C#5:4 | D5 C#5 D5 G5 A#5:2 G5:2 | A5:2 F5:2 D5:4 | E5 F5 E5 D5 C#5:2 E5:2 | D5:6 R:2',
    ],
    fanWave: [8, 1, 'C G', 'G4 C5 E5 G5 E5:2 G5:2 | D5 G5 B5 D6 G5:4'],
    fanBoss: [8, 1, 'C F G C', 'C5:2 E5:2 G5:4 | A5 G5 F5 A5 C6:4 | B5:2 G5:2 D6:4 | C6:8'],
};
const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** A note as written ('C#5') in semitones from C5 */
function semitone(name) {
    const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(name) ?? [];
    return SEMITONES[letter] + (sharp ? 1 : 0) + (Number(octave) - 5) * 12;
}
function readSong(key, [bar, sp, ch, src]) {
    let pos = 0;
    const notes = src
        .split(/[\s|]+/)
        .filter(Boolean)
        .map((t) => {
        const [n, l] = t.split(':');
        const o = { n: n === 'R' ? null : semitone(n), len: +(l || 1), pos };
        pos += o.len;
        return o;
    });
    return {
        bar,
        sp,
        circus: key === 'clown',
        notes,
        len: pos,
        ch: ch
            .split(' ')
            .map((b) => b.split('/').map((c) => ({ r: SEMITONES[c[0]], min: c[1] === 'm', seven: c[1] === '7' }))),
    };
}
// the keys are those of SCORES
const SONGS = Object.fromEntries(Object.entries(SCORES).map(([key, score]) => [key, readSong(key, score)]));
// Wave themes, in rotation; the bosses' ones are in their sheets
const WAVE_SONGS = ['march', 'ruins', 'greensleeves'];
